import { createContext, useState, useContext, useEffect } from 'react';
import { BASE_URL } from '../api/config';
import { normalizeCafe } from '../utils/normalize';

const CafesContext = createContext();

export const CafesProvider = ({ children }) => {
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch initial saved cafes from DB on mount
  useEffect(() => {
    const fetchSavedCafes = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/cafes`);
        if (response.ok) {
          const data = await response.json();
          setCafes(data.map((c) => normalizeCafe(c)));
        } else {
          console.warn("Backend database fetch failed, using local list.");
        }
      } catch (err) {
        console.error("Backend server connection failed, using local state in-memory:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSavedCafes();
  }, []);

  const addCafe = async (cafe) => {
    const normalized = normalizeCafe(cafe);
    const withSavedAt = { ...normalized, savedAt: Date.now() };

    // Optimistic update
    setCafes((prevCafes) => {
      if (prevCafes.some((c) => c.id === withSavedAt.id)) return prevCafes;
      return [...prevCafes, withSavedAt];
    });

    try {
      const response = await fetch(`${BASE_URL}/cafes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(withSavedAt),
      });
      if (!response.ok) {
        console.warn("Failed to persist cafe save on backend database.");
      }
    } catch (err) {
      console.error("Database connection failure on addCafe:", err);
    }
  };

  const removeCafe = async (id) => {
    // Optimistic update
    setCafes((prev) => prev.filter((c) => c.id !== id));

    try {
      const response = await fetch(`${BASE_URL}/cafes/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        console.warn("Failed to delete cafe from backend database.");
      }
    } catch (err) {
      console.error("Database connection failure on removeCafe:", err);
    }
  };

  return (
    <CafesContext.Provider value={{ cafes, addCafe, removeCafe, loading }}>
      {children}
    </CafesContext.Provider>
  );
};

// convenience hook
export function useCafes() {
  return useContext(CafesContext);
}
