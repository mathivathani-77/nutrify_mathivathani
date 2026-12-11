import { useEffect, useState } from "react";
import api from "../api.js";
import { useAuth } from "../auth.jsx";
import { todayISO, toBackendDate } from "../utils.js";

const CATS = ["All", "Fruits", "Indian Dishes", "Grains"];
const ROWS = [
  ["Protein", "protein", "g"], ["Carbs", "carbs", "g"], ["Fats", "fats", "g"], ["Fiber", "fiber", "g"],
  ["Sugar", "sugar", "g"], ["Saturated fat", "saturatedFat", "g"], ["Cholesterol", "cholesterol", "mg"],
  ["Sodium", "sodium", "mg"], ["Potassium", "potassium", "mg"], ["Vitamin C", "vitaminC", "mg"],
  ["Calcium", "calcium", "mg"], ["Iron", "iron", "mg"],
];

export default function Foods() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const q = query.trim();
        const { data } = await api.get(q ? `/foods/${encodeURIComponent(q)}` : "/foods");
        setFoods(Array.isArray(data) ? data : []);
      } catch {
        setError("Couldn't load foods. Check that the backend is running.");
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const shown = cat === "All" ? foods : foods.filter((f) => f.category === cat);

  return (
    <>
      <section className="hero">
        <h1>What did you eat today?</h1>
        <input className="search" placeholder="Search foods, like idli or banana" aria-label="Search foods"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="chips">
          {CATS.map((c) => (
            <button key={c} className={c === cat ? "chip active" : "chip"} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </section>

      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="muted center">Loading foods…</p>
      ) : shown.length === 0 ? (
        <p className="muted center">No foods found. Try another name or category.</p>
      ) : (
        <div className="grid">
          {shown.map((f) => (
            <button key={f._id} className="food" onClick={() => setPicked(f)}>
              <img src={f.image} alt="" loading="lazy" />
              <div className="food-body">
                <span className={f.foodType === "Vegetarian" ? "dot veg" : "dot nonveg"} title={f.foodType} />
                <h3>{f.name}</h3>
                <p className="muted">{f.calories} kcal per {f.servingSize} {f.servingUnit}</p>
                <div className="macros"><span>P {f.protein}g</span><span>C {f.carbs}g</span><span>F {f.fats}g</span></div>
              </div>
            </button>
          ))}
        </div>
      )}

      {picked && <FoodSheet food={picked} userId={user.id} onClose={() => setPicked(null)} />}
    </>
  );
}

function FoodSheet({ food, userId, onClose }) {
  const [qty, setQty] = useState(food.servingSize);
  const [msg, setMsg] = useState("");
  const factor = (Number(qty) || 0) / food.servingSize;
  const n = (k) => Math.round(food[k] * factor * 10) / 10;

  async function add() {
    try {
      await api.post("/addfoodTrack", {
        userId,
        foodId: food._id,
        quantity: Number(qty),
        date: toBackendDate(todayISO()),
      });
      setMsg("Added to your day.");
    } catch {
      setMsg("Couldn't add this food. Try again.");
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={food.name} onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <img src={food.image} alt="" />
        <h2>{food.name}</h2>
        <p className="muted">{food.category}, {food.foodType}</p>
        <div className="sheet-top">
          <label className="qty">Amount ({food.servingUnit})
            <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
          </label>
          <p className="kcal"><strong>{n("calories")}</strong> kcal</p>
        </div>
        <dl className="nutrients">
          {ROWS.map(([label, k, unit]) => (
            <div key={k}><dt>{label}</dt><dd>{n(k)} {unit}</dd></div>
          ))}
        </dl>
        <button className="btn" onClick={add} disabled={!factor}>Add to my day</button>
        {msg && <p className="note">{msg}</p>}
      </div>
    </div>
  );
}