export const EMAIL_PATTERN = "[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}";
export const PHONE_PATTERN = "\\+?[0-9]{10,15}";
export const NAME_PATTERN = "[\\p{L} \\-]{2,100}";

export const EMAIL_HINT = "Email like name@example.com";
export const PHONE_HINT = "10 to 15 digits, may start with +";
export const NAME_HINT = "Letters, spaces and hyphens only, 2 to 100 characters";

export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export const PASSWORD_PATTERN = "(?=.*[A-Za-zА-Яа-яЁё])(?=.*[0-9]).{8,72}";
export const PASSWORD_HINT = "At least 8 characters, letters and digits";
