import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { addFavourite, getMyFavourites, removeFavourite } from "./api";

const FavouritesContext = createContext(null);

function key(type, id) {
  return `${type}-${id}`;
}

export function FavouritesProvider({ children }) {
  const { user } = useAuth();
  const [cards, setCards] = useState([]);
  const [keys, setKeys] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setCards([]);
      setKeys(new Set());
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    getMyFavourites()
      .then((list) => {
        if (!cancelled) {
          setCards(list);
          setKeys(new Set(list.map((card) => key(card.type, card.id))));
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user ? user.email : "", reloadCount]);

  function isFavourite(type, id) {
    return keys.has(key(type, id));
  }

  async function toggleFavourite(type, id) {
    const wasFavourite = isFavourite(type, id);
    const next = new Set(keys);
    if (wasFavourite) {
      next.delete(key(type, id));
    } else {
      next.add(key(type, id));
    }
    setKeys(next);
    try {
      if (wasFavourite) {
        await removeFavourite(type, id);
        setCards((list) => list.filter((card) => !(card.type === type && card.id === id)));
      } else {
        await addFavourite(type, id);
        setReloadCount((count) => count + 1);
      }
    } catch (e) {
      setKeys(keys);
      throw e;
    }
  }

  const value = {
    cards: cards,
    count: keys.size,
    loading: loading,
    error: error,
    reload: () => setReloadCount((count) => count + 1),
    isFavourite: isFavourite,
    toggleFavourite: toggleFavourite
  };

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites() {
  return useContext(FavouritesContext);
}
