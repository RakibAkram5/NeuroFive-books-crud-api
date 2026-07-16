const express = require('express');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Logger Middleware
app.use((req, res, next) => {
  const start = process.hrtime();
  res.on('finish', () => {
    const diff = process.hrtime(start);
    const timeInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${timeInMs}ms`);
  });
  next();
});

// In-Memory Database (Sample Data)
let recipes = [
  {
    id: "d3b07384-d113-4ec5-a5d6-c73e16b9b3e1",
    title: "Classic Spaghetti Carbonara",
    ingredients: ["Spaghetti", "Pancetta", "Eggs", "Pecorino Romano"],
    instructions: "Cook pasta. Fry pancetta. Combine off-heat.",
    prepTimeMinutes: 20,
    isGlutenFree: false
  }
];

// Helper validation function
const validateRecipe = (recipe) => {
  const { title, ingredients, instructions, prepTimeMinutes, isGlutenFree } = recipe;
  if (!title || typeof title !== 'string') return 'Title is required';
  if (!ingredients || !Array.isArray(ingredients)) return 'Ingredients must be an array';
  if (!instructions) return 'Instructions are required';
  if (typeof prepTimeMinutes !== 'number') return 'Prep time must be a number';
  if (typeof isGlutenFree !== 'boolean') return 'isGlutenFree must be boolean';
  return null;
};

// GET ALL RECIPES
app.get('/api/recipes', (req, res) => {
  res.status(200).json(recipes);
});

// GET SINGLE RECIPE
app.get('/api/recipes/:id', (req, res) => {
  const recipe = recipes.find(r => r.id === req.params.id);
  if (!recipe) return res.status(404).json({ error: "Recipe not found" });
  res.status(200).json(recipe);
});

// CREATE RECIPE
app.post('/api/recipes', (req, res) => {
  const err = validateRecipe(req.body);
  if (err) return res.status(400).json({ error: err });

  const newRecipe = { id: crypto.randomUUID(), ...req.body };
  recipes.push(newRecipe);
  res.status(201).json(newRecipe);
});

// UPDATE RECIPE
app.put('/api/recipes/:id', (req, res) => {
  const index = recipes.findIndex(r => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Recipe not found" });

  const err = validateRecipe(req.body);
  if (err) return res.status(400).json({ error: err });

  recipes[index] = { id: req.params.id, ...req.body };
  res.status(200).json(recipes[index]);
});

// DELETE RECIPE
app.delete('/api/recipes/:id', (req, res) => {
  const index = recipes.findIndex(r => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Recipe not found" });

  const deleted = recipes.splice(index, 1);
  res.status(200).json({ message: "Deleted successfully", deleted: deleted[0] });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});