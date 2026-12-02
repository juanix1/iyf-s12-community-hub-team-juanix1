-- Task 21.5: SQL Fundamentals (SQLite)
-- Catherine Nduku (@Ndush-gif)

-- Start fresh each time the script runs
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS users;

-- 1. Users table (added for the JOIN)
CREATE TABLE users (
  id        INTEGER PRIMARY KEY,
  username  TEXT NOT NULL UNIQUE,
  main_route TEXT
);

-- 2. Posts table: each post points to its author with a foreign key
CREATE TABLE posts (
  id       INTEGER PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id),
  title    TEXT NOT NULL,
  route    TEXT NOT NULL,
  fare_ksh INTEGER NOT NULL,
  likes    INTEGER DEFAULT 0
);

-- 3. Insert rows
INSERT INTO users (username, main_route) VALUES
  ('catherine', 'Thika Road'),
  ('mary',      'Mombasa Road'),
  ('julius',    'Waiyaki Way');

INSERT INTO posts (user_id, title, route, fare_ksh, likes) VALUES
  (1, 'Slow traffic at Roysambu',   'Thika Road',   100, 3),
  (2, 'Gridlock near the airport',  'Mombasa Road', 150, 7),
  (1, 'Smooth ride from Githurai',  'Thika Road',    80, 1),
  (3, 'Long queue at Westlands',    'Waiyaki Way',  120, 5);

-- 4. SELECT all posts ordered by likes (highest first)
SELECT id, title, likes
FROM posts
ORDER BY likes DESC;

-- 5. SELECT only posts by one author (WHERE)
SELECT id, title, route
FROM posts
WHERE user_id = 1;

-- 6. JOIN: each post with its author's username
SELECT posts.title, users.username, posts.fare_ksh
FROM posts
JOIN users ON posts.user_id = users.id
ORDER BY posts.likes DESC;
