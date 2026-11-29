# Writing a new post

Posts (articles and projects) live in MongoDB Atlas, database **`Portfolio`**. The site reads them
live through the API, so a new post appears on the site within about a minute: no build, no deploy.

A post is **two documents**:

| Collection   | Holds                                   | Linked by                              |
| ------------ | --------------------------------------- | -------------------------------------- |
| `meta-posts` | title, type, tags, dates, cover, summary | its `_id`                              |
| `posts`      | the body, as a list of blocks           | `post` = the `meta-posts` `_id` (text) |

---

## Step 1 – Upload images to Cloudinary (optional)

1. Cloudinary Console → **Media Library** → **Upload**.
2. Click the image → copy its URL, e.g.
   `https://res.cloudinary.com/<cloud>/image/upload/v1764000000/my-cover_ab12cd.png`

Any size or format is fine (SVG too); the site resizes and converts automatically.

## Step 2 – Add the summary to `meta-posts`

Atlas → **Browse Collections** → `Portfolio` → `meta-posts` → **Insert Document** → switch to the
`{}` (JSON) view and paste:

```json
{
  "title": "Building a REST API with Spring Boot",
  "description": "How I designed, tested and deployed a small REST API with Spring Boot and PostgreSQL.",
  "postType": "article",
  "type": "Article",
  "category": "Backend",
  "field": "Backend Development",
  "tags": ["Spring Boot", "Java", "PostgreSQL", "REST"],
  "image": "https://res.cloudinary.com/<cloud>/image/upload/v1764000000/my-cover_ab12cd.png",
  "publishedAt": "2026-12-01T00:00:00Z",
  "modifiedAt": "2026-12-01T00:00:00Z",
  "link": ""
}
```

| Field         | Required | What it does                                                                                       |
| ------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `title`       | yes      | Post title.                                                                                        |
| `postType`    | yes      | `"article"` or `"project"`. Decides the **Articles** / **Projects** page. A new value gets its own card. |
| `publishedAt` | yes      | Date in ISO format. Newest posts are shown first.                                                  |
| `tags`        | yes      | List of tags; used for search and the category cards. Use `[]` for none.                           |
| `description` | no       | Card summary. If missing, the first paragraph of the body is used.                                 |
| `category`    | no       | Filter chip on the "All posts" page (e.g. `Backend`, `Testing`).                                   |
| `field`       | no       | Small orange label on the card (e.g. `Software Testing`).                                          |
| `type`        | no       | Display type, e.g. `Article`, `Project`, `Case Study`.                                             |
| `image`       | no       | Cover image link. If missing, a default article/project cover is used.                             |
| `modifiedAt`  | no       | Shown as "Updated …" on the card. Defaults to `publishedAt`.                                       |
| `link`        | no       | External link (live demo, repo, Medium). Adds a **View project** button (**Read original** on articles). Use `""` for none.        |

After inserting, **copy the new document's `_id`** (the text inside `ObjectId("…")`).

## Step 3 – Add the body to `posts`

`posts` → **Insert Document** → JSON view:

```json
{
  "post": "PASTE_THE_META_POSTS_ID_HERE",
  "content": [
    { "h": { "type": "h1", "content": "Building a REST API with Spring Boot" } },
    { "p": { "content": "In this post I walk through the design of a small REST API." } },
    { "h": { "type": "h2", "content": "Project setup" } },
    { "list": { "content": ["Spring Boot 3", "PostgreSQL", "Testcontainers for tests"] } },
    { "code": { "language": "java", "caption": "UserController.java", "content": "@GetMapping(\"/users\")\nList<User> all() { return repo.findAll(); }" } },
    { "note": { "content": "Keep controllers thin; put logic in services." } },
    { "tip": { "content": "Run the tests with ./mvnw test before every push." } },
    { "quote": { "content": "Make it work, make it right, make it fast.", "author": "Kent Beck" } },
    { "media": { "url": "https://res.cloudinary.com/<cloud>/image/upload/v1764000000/diagram_xy12.png", "caption": "Request flow" } }
  ]
}
```

`post` must be the `_id` from step 2 **as text** (in quotes), not an `ObjectId`.

### Block types

Blocks appear in the order you list them. Each block is an object with **one** key:

| Block   | Shape                                                              | Shows as                                   |
| ------- | ------------------------------------------------------------------ | ------------------------------------------ |
| `h`     | `{ "type": "h1" \| "h2", "content": "…" }`                          | Heading, also listed in the post's table of contents |
| `p`     | `{ "content": "…" }`                                               | Paragraph                                  |
| `list`  | `{ "content": ["…", "…"] }`                                        | Bullet list                                |
| `code`  | `{ "language": "java", "caption": "File.java", "content": "…" }`   | Code block with copy button; `caption` optional |
| `note`  | `{ "content": "…" }`                                               | Blue info box                              |
| `tip`   | `{ "content": "…" }`                                               | Green tip box                              |
| `quote` | `{ "content": "…", "author": "…" }`                                | Quote; `author` optional                   |
| `media` | `{ "url": "<Cloudinary link>", "caption": "…" }`                    | Image with caption; `caption` optional     |

In JSON, a line break inside text is `\n` and a double quote is `\"`.

## Step 4 – Check it

Open the site → **Blog**. The post shows within about a minute (the API caches for 60 s).
Open it to check the body.

## Editing or removing a post

- **Edit:** change the documents in Atlas; update `modifiedAt`.
- **Remove:** delete the `meta-posts` document **and** its `posts` document (same `post` id).

## Troubleshooting

| Problem                       | Cause                                                                   |
| ----------------------------- | ----------------------------------------------------------------------- |
| Post not listed               | `meta-posts` document missing `title`, `postType` or `publishedAt`.     |
| "Post not found" when opened  | No `posts` document, or its `post` isn't exactly the meta `_id` as text. |
| Block missing                 | Unknown block key or misspelled (`paragraph` instead of `p`).           |
| Broken image                  | The URL isn't a working public link; open it in a new tab to check.     |
