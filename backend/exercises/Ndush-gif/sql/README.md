# Week 11 – Task 21.5: SQL Fundamentals (SQLite)

**Author:** Catherine Nduku ([@Ndush-gif](https://github.com/Ndush-gif))

A small relational database of commuter posts and their authors, built with SQLite. It sits beside CommunityHub (which uses MongoDB) to practise SQL.

## Files

| File | What it does |
|------|--------------|
| `posts.sql` | Creates the `users` and `posts` tables, inserts rows, and runs the queries |
| `run.js` | Runs `posts.sql` with Node's built-in SQLite and prints each result as a table |

## How to run

Needs Node.js 22.13 or newer (SQLite is built in, nothing to install):

```bash
cd backend/exercises/Ndush-gif/sql
node run.js
```

## Tasks completed

- [x] Create the table and insert at least 3 rows (3 users, 4 posts)
- [x] SELECT all posts ordered by likes (descending)
- [x] SELECT only posts by one author (WHERE)
- [x] Add a `users` table and write one JOIN linking posts to users
- [x] SQL vs NoSQL note (below)

## Output

**Posts ordered by likes**
```sql
SELECT id, title, likes FROM posts ORDER BY likes DESC;
```
| id | title | likes |
|----|-------|-------|
| 2 | Gridlock near the airport | 7 |
| 4 | Long queue at Westlands | 5 |
| 1 | Slow traffic at Roysambu | 3 |
| 3 | Smooth ride from Githurai | 1 |

**Posts by one author (WHERE)**
```sql
SELECT id, title, route FROM posts WHERE user_id = 1;
```
|index| id | title | route |
|-----|----|-------|-------|
|0    | 1 | Slow traffic at Roysambu | Thika Road |
|1    | 3 | Smooth ride from Githurai | Thika Road |

**Posts with their author (JOIN)**
```sql
SELECT posts.title, users.username, posts.fare_ksh
FROM posts
JOIN users ON posts.user_id = users.id
ORDER BY posts.likes DESC;
```
|(index)| title | username | fare_ksh |
|0      |-------|----------|----------|
|1      | Gridlock near the airport | mary | 150 |
|2      | Long queue at Westlands | julius | 120 |
|3      | Slow traffic at Roysambu | catherine | 100 |
|4      | Smooth ride from Githurai | catherine | 80 |

## SQL vs NoSQL in CommunityHub

| SQL (SQLite) | MongoDB / Mongoose |
|--------------|--------------------|
| `CREATE TABLE posts (...)` | `new mongoose.Schema({...})` |
| `NOT NULL` | `required: true` |
| `user_id INTEGER REFERENCES users(id)` | `author: { type: ObjectId, ref: 'User' }` |
| `WHERE user_id = 1` | `Post.find({ author: id })` |
| `ORDER BY likes DESC` | `.sort({ likes: -1 })` |
| `JOIN users ON posts.user_id = users.id` | `.populate('author', 'name')` |

## When would I choose SQL over NoSQL?

I would choose SQL when the data has a fixed structure and many relationships between tables, for example users, posts and comments that must always point to each other correctly, or payments where every record must follow strict rules. SQL checks those rules in the database itself (foreign keys, `NOT NULL`, transactions) and JOINs make it easy to combine related data in one query. NoSQL like MongoDB suits CommunityHub's posts better when the shape of the data changes often or each item is mostly read on its own, because new fields can be added without changing a table.
