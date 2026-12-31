
import pool from "./db.js";

const TOTAL_RECORDS = 100_000;
const BATCH_SIZE = 1_000;

const firstNames = [
    "Rahul", "Amit", "Swastik", "Priya", "Ananya",
    "Arjun", "Rohan", "Sneha", "Neha", "Aditya"
];

const lastNames = [
    "Das", "Sharma", "Roy", "Singh", "Dutta",
    "Sen", "Gupta", "Kumar", "Bose", "Mukherjee"
];

function generateUser(i) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];

    return {
        name: `${firstName} ${lastName}`,
        email: `seed.user.${i}@example.test`,
        age: 18 + (i % 45)
    };
}

async function seedDatabase() {
    const client = await pool.connect();

    try {
        console.log("Starting database seeding...");

        await client.query("BEGIN");

        // Create the table if it doesn't exist
        await client.query(`
            CREATE TABLE IF NOT EXISTS seed_users (
                id BIGSERIAL PRIMARY KEY,
                full_name VARCHAR(100) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                age INTEGER NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        `);

        for (let start = 0; start < TOTAL_RECORDS; start += BATCH_SIZE) {
            const end = Math.min(start + BATCH_SIZE, TOTAL_RECORDS);

            const values = [];
            const placeholders = [];

            for (let i = start; i < end; i++) {
                const user = generateUser(i);

                const offset = values.length;

                values.push(user.name, user.email, user.age);

                placeholders.push(
                    `($${offset + 1}, $${offset + 2}, $${offset + 3})`
                );
            }

            const query = `
                INSERT INTO seed_users (full_name, email, age)
                VALUES ${placeholders.join(", ")}
                ON CONFLICT (email) DO NOTHING
            `;

            await client.query(query, values);

            console.log(`Processed ${end} / ${TOTAL_RECORDS} records`);
        }

        await client.query("COMMIT");

        const result = await client.query(
            "SELECT COUNT(*) FROM seed_users"
        );

        console.log("Seeding completed!");
        console.log("Total records:", result.rows[0].count);

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Seeding failed:", error);

    } finally {
        client.release();
        await pool.end();
    }
}

seedDatabase();
