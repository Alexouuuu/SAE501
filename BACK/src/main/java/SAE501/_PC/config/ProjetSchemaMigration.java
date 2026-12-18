package SAE501._PC.config;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(0)
public class ProjetSchemaMigration implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ProjetSchemaMigration.class);
    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    public ProjetSchemaMigration(DataSource dataSource, JdbcTemplate jdbcTemplate) {
        this.dataSource = dataSource;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            String database = connection.getMetaData().getDatabaseProductName();
            if (!"MySQL".equalsIgnoreCase(database) && !"MariaDB".equalsIgnoreCase(database)) {
                return;
            }

            try (ResultSet columns = connection.getMetaData().getColumns(
                connection.getCatalog(),
                null,
                "projet",
                "statut_projet"
            )) {
                if (columns.next() && "enum".equalsIgnoreCase(columns.getString("TYPE_NAME"))) {
                    jdbcTemplate.execute(
                        "ALTER TABLE projet MODIFY COLUMN statut_projet VARCHAR(20) NOT NULL"
                    );
                    log.info("Migrated projet.statut_projet from ENUM to VARCHAR.");
                }
            }
        }
    }
}
