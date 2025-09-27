import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";


const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const now = new Date().toISOString()

const postPath = path.join(dirname, "../database/post.json");

async function readPosts() {
  const data = await fs.readFile(postPath, "utf-8");
  return JSON.parse(data);
}

async function writePosts(posts) {
  await fs.writeFile(postPath, JSON.stringify(posts, null, 2));
}

// CREATE
export async function createPost(req, res) {
  try {
    const { title, content, category, tags } = req.body;

    if (!title || !content || !category || !tags) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const posts = await readPosts();
    const newPost = {
      id: posts.length + 1,
      title,
      content,
      category,
      tags,
      createdAt: now,
      updatedAt: now
    };

    posts.push(newPost);
    await writePosts(posts);

    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function getAllPosts(req, res) {
  try {
    const { search } = req.query;
    let posts = await readPosts();

    if (search) {
      posts = posts.filter(
        post =>
          post.title.toLowerCase().includes(search.toLowerCase()) ||
          post.content.toLowerCase().includes(search.toLowerCase()) ||
          post.category.toLowerCase().includes(search.toLowerCase()) ||
          post.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
      );
    }

    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export async function getPostById(req, res) {
  try {
    const posts = await readPosts();
    const post = posts.find(p => p.id === parseInt(req.params.id));

    if (!post) return res.status(404).json({ error: "Post topilmadi." });

    res.status(200).json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// UPDATE
export async function updatePost(req, res) {
  try {
    const {id} = req.params
    const posts = await readPosts();
    const index = posts.findIndex(p => String(p.id) === String(id));

    if (index === -1) return res.status(404).json({ error: "Post topilmadi." });

    const { title, content, category, tags } = req.body;

    if (!title && !content && !category && !tags) {
      return res.status(400).json({ error: "Kamida bitta maydon bolishi shart." });
    }

    if (title) posts[index].title = title;
    if (content) posts[index].content = content;
    if (category) posts[index].category = category;
    if (tags) posts[index].tags = tags;

    posts[index].updatedAt = now;

    await writePosts(posts);

    res.status(200).json(posts[index]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


// DELETE
export async function deletePost(req, res) {
  try {
    const posts = await readPosts();
    const index = posts.findIndex(p => p.id === parseInt(req.params.id));

    if (index === -1) return res.status(404).json({ error: "Post not found" });

    posts.splice(index, 1);
    await writePosts(posts);

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
