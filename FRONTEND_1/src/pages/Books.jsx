import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import { FaHeart } from "react-icons/fa";

export default function Books() {
  const nav = useNavigate();

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [rentals, setRentals] = useState([]);

  const userId = localStorage.getItem("userId");

  const load = async () => {
    try {
      const res = await API.get("/books");
      let data = res.data;

      const prof = await API.get("/users/profile");
      setRentals(prof.data.rentals || []);

      if (filter === "fiction")
        data = data.filter(b => b.category === "Fiction");

      if (filter === "nonfiction")
        data = data.filter(b => b.category === "Non-Fiction");

      if (search)
        data = data.filter(b =>
          b.title.toLowerCase().includes(search.toLowerCase())
        );

      setBooks(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [search, filter]);

  // ✅ FIXED LIKE FUNCTION
  const toggleLike = async (e, id) => {
    e.stopPropagation(); // stop card navigation
    try {
      await API.post(`/users/like/${id}`);
      await load(); // force refresh
    } catch (err) {
      console.error(err);
    }
  };

  const rentBook = async (e, id) => {
    e.stopPropagation();
    await API.post(`/users/rent/${id}`);
    load();
  };

  const returnBook = async (e, id) => {
    e.stopPropagation();
    await API.post(`/users/return/${id}`);
    load();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-black via-indigo-950 to-purple-950 text-white">
      <Sidebar />
      <div className="flex-1 p-10">

        {/* FILTER BAR */}
        <div className="flex gap-4 mb-10">
          <input
            placeholder="Search..."
            onChange={e => setSearch(e.target.value)}
            className="bg-black/40 p-2 rounded"
          />
          <select
            onChange={e => setFilter(e.target.value)}
            className="bg-black/40 p-2 rounded"
          >
            <option value="all">All</option>
            <option value="fiction">Fiction</option>
            <option value="nonfiction">Non-Fiction</option>
          </select>
        </div>

        {/* BOOK GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {books.map(b => {
            const r = rentals.find(x => x.bookId?._id === b._id);
            const liked = b.likes?.includes(userId);

            return (
              <div
                key={b._id}
                onClick={() => nav(`/book/${b._id}`)}
                className="cursor-pointer bg-white/10 rounded-2xl overflow-hidden hover:scale-105 transition"
              >
                <img
                  src={b.image}
                  className="h-64 w-full object-cover"
                />

                <div className="p-4">
                  <h3 className="font-bold">{b.title}</h3>
                  <p className="text-purple-300">{b.category}</p>

                  <div className="flex justify-between mt-3 items-center">

                    {!r && (
                      <button
                        onClick={(e) => rentBook(e, b._id)}
                        className="bg-indigo-600 px-4 py-1 rounded-full"
                      >
                        Rent
                      </button>
                    )}

                    {r?.status === "requested" && (
                      <span className="text-yellow-400 font-semibold">
                        Requested
                      </span>
                    )}

                    {r?.status === "approved" && (
                      <button
                        onClick={(e) => returnBook(e, b._id)}
                        className="bg-yellow-500 px-4 py-1 rounded-full"
                      >
                        Return
                      </button>
                    )}

                    <FaHeart
                      onClick={(e) => toggleLike(e, b._id)}
                      className={`cursor-pointer text-xl ${
                        liked ? "text-red-500" : "text-white"
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
