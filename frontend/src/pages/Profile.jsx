import { useEffect, useState } from "react";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";

export default function Profile() {
  const [data, setData] = useState({ user: {}, rentals: [] });
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});

  // Load profile and rentals
  const load = async () => {
    try {
      const res = await API.get("/users/profile");
      setData(res.data);
      setForm({
        name: res.data.user.name || "",
        email: res.data.user.email || "",
        phone: res.data.user.phone || "",
        place: res.data.user.place || "",
        education: res.data.user.education || "",
      });
    } catch (err) {
      console.error(err);
      alert("Failed to load profile");
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Save profile edits
  const save = async () => {
    try {
      await API.put("/users/profile", form);
      alert("Profile updated successfully!");
      setEdit(false);
      load();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-black via-indigo-950 to-purple-950 text-white">
      <Sidebar />

      <div className="flex-1 p-10 grid md:grid-cols-3 gap-8">

        {/* Profile Card */}
        <div className="md:col-span-1 bg-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-xl space-y-3">
          <h2 className="text-xl font-bold">👤 My Profile</h2>

          {!edit ? (
            <>
              <p><b>Name:</b> {data.user.name}</p>
              <p><b>Email:</b> {data.user.email}</p>
              <p><b>Phone:</b> {data.user.phone}</p>
              <p><b>Place:</b> {data.user.place}</p>
              <p><b>Education:</b> {data.user.education}</p>

              <button
                onClick={() => setEdit(true)}
                className="mt-3 bg-indigo-600 hover:bg-indigo-700 px-4 py-1 rounded-full"
              >
                Edit Profile
              </button>
            </>
          ) : (
            <>
              {["name", "email", "phone", "place", "education"].map((f) => (
                <input
                  key={f}
                  value={form[f] || ""}
                  onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded p-2 text-white outline-none mb-2"
                  placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                />
              ))}

              <div className="flex gap-3 mt-2">
                <button
                  onClick={() => setEdit(false)}
                  className="bg-red-500/40 hover:bg-red-500/70 px-4 py-1 rounded-full"
                >
                  Cancel
                </button>
                <button
                  onClick={save}
                  className="bg-green-600 hover:bg-green-700 px-4 py-1 rounded-full"
                >
                  Save Changes
                </button>
              </div>
            </>
          )}
        </div>

        {/* Rentals */}
        <div className="md:col-span-2">
          <h3 className="text-xl font-bold mb-4">📚 My Rentals</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {data.rentals.length === 0 && (
              <p className="text-gray-300 col-span-full">No rentals yet.</p>
            )}
            {data.rentals.map((r) => (
              <div
                key={r._id}
                className="group flex gap-4 bg-white/10 backdrop-blur-xl rounded-xl p-4 shadow hover:scale-105 transition"
              >
                <img
                  src={r.bookId.image}
                  alt={r.bookId.title}
                  className="h-24 w-16 object-cover rounded-lg shadow-lg"
                />
                <div className="flex-1">
                  <p className="font-bold text-lg">{r.bookId.title}</p>
                  <p className="text-sm text-purple-300">
                    Due: {r.dueDate ? new Date(r.dueDate).toDateString() : "-"}
                  </p>
                  <p className="text-xs text-white/60 mt-1">
                    Status: {r.status}
                  </p>
                  {r.status === "approved" && (
                    <button
                      onClick={async () => {
                        try {
                          await API.post(`/users/return/${r.bookId._id}`);
                          alert("Book returned successfully!");
                          load();
                        } catch (err) {
                          console.error(err);
                          alert("Failed to return book");
                        }
                      }}
                      className="mt-2 bg-yellow-500/40 hover:bg-yellow-500/70 px-3 py-1 rounded-full text-sm"
                    >
                      Return Book
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
