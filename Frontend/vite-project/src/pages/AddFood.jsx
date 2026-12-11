import { useState } from "react";
import api from "../api.js";

const NUM = [
  ["calories", "Calories (kcal)"], ["protein", "Protein (g)"], ["carbs", "Carbs (g)"], ["fats", "Fats (g)"],
  ["fiber", "Fiber (g)"], ["sugar", "Sugar (g)"], ["saturatedFat", "Saturated fat (g)"],
  ["cholesterol", "Cholesterol (mg)"], ["sodium", "Sodium (mg)"], ["potassium", "Potassium (mg)"],
  ["vitaminC", "Vitamin C (mg)"], ["calcium", "Calcium (mg)"], ["iron", "Iron (mg)"],
];
const EMPTY = {
  name: "", category: "Fruits", image: "", servingSize: 100, servingUnit: "g", foodType: "Vegetarian",
  ...Object.fromEntries(NUM.map(([k]) => [k, ""])),
};

export default function AddFood() {
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ text: "", ok: true });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const payload = { ...form, servingSize: Number(form.servingSize) };
    NUM.forEach(([k]) => (payload[k] = Number(form[k])));
    try {
      await api.post("/addFood", payload);
      setMsg({ text: `${form.name} added to the food list.`, ok: true });
      setForm(EMPTY);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Couldn't save the food. Check every field.", ok: false });
    }
  }

  return (
    <section className="admin">
      <h1>Add a food</h1>
      <p className="muted">Enter values per serving. Users see these on the Foods page.</p>
      <form className="form admin-form" onSubmit={submit}>
        <label>Name<input name="name" minLength={3} required value={form.name} onChange={change} /></label>
        <label>Image URL<input name="image" type="url" required value={form.image} onChange={change} /></label>
        <label>Category
          <select name="category" value={form.category} onChange={change}>
            <option>Fruits</option><option>Indian Dishes</option><option>Grains</option>
          </select>
        </label>
        <label>Food type
          <select name="foodType" value={form.foodType} onChange={change}>
            <option>Vegetarian</option><option>Non-Vegetarian</option>
          </select>
        </label>
        <label>Serving size<input name="servingSize" type="number" min="0" required value={form.servingSize} onChange={change} /></label>
        <label>Serving unit<input name="servingUnit" required value={form.servingUnit} onChange={change} /></label>
        {NUM.map(([k, label]) => (
          <label key={k}>{label}<input name={k} type="number" step="any" min="0" required value={form[k]} onChange={change} /></label>
        ))}
        {msg.text && <p className={msg.ok ? "note wide" : "alert wide"}>{msg.text}</p>}
        <button className="btn wide">Add food</button>
      </form>
    </section>
  );
}