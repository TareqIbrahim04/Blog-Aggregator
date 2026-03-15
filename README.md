# Blog Aggregator CLI

A command line **Blog/RSS Aggregator** built with **TypeScript**, **PostgreSQL**, and **Drizzle ORM**.  
This project allows users to register, follow RSS feeds, aggregate posts, and browse content directly from the terminal.

---

# Features

- User registration and login system
- RSS feed management
- Follow / unfollow feeds
- Automatic feed aggregation
- Store posts in PostgreSQL
- Browse posts from followed feeds
- CLI command architecture
- Middleware authentication system
- Background feed scraper

---

# Tech Stack

- Node.js
- TypeScript
- PostgreSQL
- Drizzle ORM
- fast-xml-parser
- CLI architecture

---

# Installation

## Install dependencies

```bash
npm install
```

---

# Database Setup

Make sure PostgreSQL is running.

## Generate migrations

```bash
npx drizzle-kit generate
```

## Run migrations

```bash
npx drizzle-kit migrate
```

---

# Configuration

The application requires a config file.

Create:

```bash
~/.gatorconfig.json
```

Example:

```json
{
  "db_url":"postgres://postgres:postgres@localhost:5432/gator"
}
```

After login:

```json
{
  "db_url":"postgres://postgres:postgres@localhost:5432/gator",
  "current_user_name":"tareq"
}
```

---

# Usage

Run commands:

```bash
npm run dev <command>
```

Example:

```bash
npm run dev register tareq
```

---

# Commands

| Command | Description |
|--------|-------------|
| register <username> | Create new user |
| login <username> | Login as user |
| users | List users |
| reset | Delete users |
| addfeed <name> <url> | Add RSS feed |
| feeds | List feeds |
| follow <url> | Follow feed |
| unfollow <url> | Unfollow feed |
| following | Show followed feeds |
| agg <duration> | Start aggregator |
| browse <limit> | Show posts |

---

# Examples

## Register

```bash
npm run dev register tareq
```

## Login

```bash
npm run dev login tareq
```

## Add feed

```bash
npm run dev addfeed "HackerNews" https://hnrss.org/frontpage
```

## Follow feed

```bash
npm run dev follow https://hnrss.org/frontpage
```

## Run aggregator

```bash
npm run dev agg 10s
```

Durations:

```
500ms
10s
5m
1h
```

Stop with:

```bash
CTRL + C
```

## Browse posts

```bash
npm run dev browse 5
```

## Demo

Example workflow:

register → login → addfeed → follow → agg → browse

---

# How Aggregation Works

The aggregator:

1. Fetches RSS feeds
2. Parses XML
3. Extracts posts
4. Stores posts
5. Repeats periodically

This simulates a backend worker service.

---

# Database Schema

The application uses four main tables:

## users

Stores registered users.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | text | Unique username |
| created_at | timestamp | Creation time |
| updated_at | timestamp | Last update |

Relationship:
- One user can create many feeds
- One user can follow many feeds

---

## feeds

Stores RSS feeds.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | text | Feed name |
| url | text | Unique RSS URL |
| user_id | uuid | Creator user |
| last_fetched_at | timestamp | Last scrape time |
| created_at | timestamp | Creation time |
| updated_at | timestamp | Last update |

Relationship:
- Each feed belongs to one user
- One feed can have many followers
- One feed can have many posts

---

## feed_follows

Join table connecting users and feeds.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | Following user |
| feed_id | uuid | Followed feed |
| created_at | timestamp | Follow time |
| updated_at | timestamp | Last update |

Constraints:
- Unique (user_id, feed_id)
- Prevents duplicate follows

Relationship:
- Many-to-many between users and feeds

---

## posts

Stores RSS posts fetched by the aggregator.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| title | text | Post title |
| url | text | Unique post URL |
| description | text | Post summary |
| published_at | timestamp | RSS publish date |
| feed_id | uuid | Source feed |
| created_at | timestamp | Insert time |
| updated_at | timestamp | Last update |

Constraints:
- Unique URL (prevents duplicate posts)

Relationship:
- Each post belongs to one feed

---

# Entity Relationship Overview

```
users
  │
  ├── feeds (creator)
  │       │
  │       └── posts
  │
  └── feed_follows
          │
          └── feeds
```

# Contact me

tareq.ibra.04@gmail.com

---

# Notes

This project demonstrates backend architecture concepts using a CLI application.
