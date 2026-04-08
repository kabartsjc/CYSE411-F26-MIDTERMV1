const express = require("express")
const sqlite3 = require("sqlite3").verbose()
const bodyParser = require("body-parser")

const app = express()
const db = new sqlite3.Database("portal.db")

app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            password TEXT
        )
    `)

    db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {

        if (row.count === 0) {

            db.run(
                "INSERT INTO users (username, password) VALUES (?, ?)",
                ["admin", "admin123"]
            )

            db.run(
                "INSERT INTO users (username, password) VALUES (?, ?)",
                ["employee", "password"]
            )
        }

    })

})


app.post("/login", (req, res) => {

    const username = req.body.username
    const password = req.body.password

    // ==============================
    // FIX: PARAMETERIZED QUERY
    // ==============================

    // WHAT:
    // Replace string concatenation with parameterized query

    // WHY:
    // Prevent SQL Injection by separating code from data

    // CONSEQUENCE (if not fixed):
    // Attackers can inject SQL (e.g., ' OR '1'='1) and bypass authentication

    const query = "SELECT * FROM users WHERE username = ? AND password = ?"

    console.log("\nExecuting SQL (SAFE):")
    console.log(query, [username, password])

    db.all(query, [username, password], (err, rows) => {

        if (err) {
            return res.status(500).send("Database error")
        }

        // ==============================
        //  FIX: STRICT AUTH CHECK
        // ==============================

        // WHAT:
        // Ensure only exact matches succeed

        // WHY:
        // Defensive programming in case DB behavior changes

        // CONSEQUENCE:
        // Without strict checks, edge cases could allow unintended access

        if (rows && rows.length === 1) {
            res.send("Login success")
        } else {
            res.send("Login failed")
        }

    })

})


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000")
})