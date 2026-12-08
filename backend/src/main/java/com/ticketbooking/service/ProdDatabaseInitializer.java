package com.ticketbooking.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.util.List;

@Component
@Profile("prod")
public class ProdDatabaseInitializer implements InitializingBean {

    private static final Logger log = LoggerFactory.getLogger(ProdDatabaseInitializer.class);

    private final DataSource dataSource;
    private final String resetToken;

    public ProdDatabaseInitializer(DataSource dataSource,
                                   @Value("${app.db.reset-token:}") String resetToken) {
        this.dataSource = dataSource;
        this.resetToken = resetToken == null ? "" : resetToken.trim();
    }

    @Override
    public void afterPropertiesSet() {
        JdbcTemplate jdbc = new JdbcTemplate(dataSource);
        jdbc.execute("CREATE TABLE IF NOT EXISTS app_meta (meta_key VARCHAR(50) PRIMARY KEY, meta_value VARCHAR(200))");

        boolean hasTables = jdbc.queryForObject("SELECT to_regclass('public.users')::text", String.class) != null;
        boolean resetRequested = !resetToken.isEmpty() && !resetToken.equals(storedToken(jdbc));

        if (hasTables && !resetRequested) {
            log.info("Database already exists, schema.sql and data.sql are skipped");
            addTicketCodesTable();
            return;
        }

        log.info(hasTables
                ? "APP_DB_RESET_TOKEN changed: recreating tables and demo data"
                : "Empty database: creating tables and demo data");
        ResourceDatabasePopulator populator = new ResourceDatabasePopulator(
                new ClassPathResource("schema.sql"), new ClassPathResource("data.sql"));
        populator.setSqlScriptEncoding("UTF-8");
        populator.execute(dataSource);
        addTicketCodesTable();

        if (!resetToken.isEmpty()) {
            jdbc.update("INSERT INTO app_meta (meta_key, meta_value) VALUES ('reset_token', ?) "
                    + "ON CONFLICT (meta_key) DO UPDATE SET meta_value = EXCLUDED.meta_value", resetToken);
        }
    }

    /** ticket_codes.sql uses CREATE TABLE IF NOT EXISTS, so it is safe to run on every start. */
    private void addTicketCodesTable() {
        ResourceDatabasePopulator populator = new ResourceDatabasePopulator(new ClassPathResource("ticket_codes.sql"));
        populator.setSqlScriptEncoding("UTF-8");
        populator.execute(dataSource);
    }

    private String storedToken(JdbcTemplate jdbc) {
        List<String> values = jdbc.queryForList("SELECT meta_value FROM app_meta WHERE meta_key = 'reset_token'", String.class);
        return values.isEmpty() ? "" : values.get(0);
    }
}
