import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api.js";
import { useAuth } from "../auth.jsx";
import { todayISO } from "../utils.js";

export default function Track() {
  const { user } = useAuth();
  const [date, setDate] = useState(todayISO());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    api.get(`/mytrack/${user.id}/${date}`)
      .then(({ data }) => live && setItems(Array.isArray(data) ? data : []))
      .catch(() => live && setError("Couldn't load your day. Check that the backend is running."))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [date, user.id]);

  const valid = items.filter((i) => i.foodId); // skip entries whose food was deleted
  const sum = (k) => valid.reduce((s, i) => s + (i.foodId[k] * i.quantity) / i.foodId.servingSize, 0);
  const t = { kcal: sum("calories"), p: sum("protein"), c: sum("carbs"), f: sum("fats") };

  // Plate ring: share of calories from protein (4/g), carbs (4/g) and fat (9/g)
  const pc = t.p * 4, cc = t.c * 4, fc = t.f * 9, all = pc + cc + fc;
  const a = all ? (pc / all) * 360 : 0;
  const b = all ? a + (cc / all) * 360 : 0;
  const ring = all
    ? { background: `conic-gradient(var(--protein) 0 ${a}deg, var(--carbs) ${a}deg ${b}deg, var(--fat) ${b}deg 360deg)` }
    : {};

  return (
    <section className="day">
      <div className="day-head">
        <h1>My day</h1>
        <input type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} aria-label="Pick a date" />
      </div>

      <div className="plate-wrap">
        <div className="plate" style={ring}>
          <div className="plate-inner"><strong>{Math.round(t.kcal)}</strong><span>kcal</span></div>
        </div>
        <ul className="legend">
          <li><i style={{ background: "var(--protein)" }} />Protein<b>{t.p.toFixed(1)} g</b></li>
          <li><i style={{ background: "var(--carbs)" }} />Carbs<b>{t.c.toFixed(1)} g</b></li>
          <li><i style={{ background: "var(--fat)" }} />Fats<b>{t.f.toFixed(1)} g</b></li>
        </ul>
      </div>

      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="muted center">Loading…</p>
      ) : valid.length === 0 ? (
        <p className="muted center">Nothing logged for this day. <Link to="/foods">Add a food</Link></p>
      ) : (
        <ul className="entries">
          {valid.map((i) => (
            <li key={i._id}>
              <img src={i.foodId.image} alt="" />
              <div>
                <h3>{i.foodId.name}</h3>
                <p className="muted">{i.quantity} {i.foodId.servingUnit}</p>
              </div>
              <span className="entry-kcal">{Math.round((i.foodId.calories * i.quantity) / i.foodId.servingSize)} kcal</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}