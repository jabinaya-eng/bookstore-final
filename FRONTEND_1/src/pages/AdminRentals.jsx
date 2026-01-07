import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";

export default function AdminRentals() {
  const navigate = useNavigate();
  const [rentals, setRentals] = useState([]);

  const load = async () => {
    const res = await API.get("/rentals");
    setRentals(res.data);
  };

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    await API.put(`/rentals/approve/${id}`);
    load();
  };

  const reject = async (id) => {
    await API.put(`/rentals/reject/${id}`);
    load();
  };

  const markReturned = async (id) => {
    await API.put(`/rentals/return/${id}`);
    load();
  };

  const clearHistory = async () => {
    if (!window.confirm("Clear rental history?")) return;
    await API.delete("/rentals/clear-history");
    load();
  };

  const requests = rentals.filter(r => r.status === "requested");
  const history = rentals.filter(r => r.status !== "requested");

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-black text-white">
      <Sidebar />

      <div className="flex-1 p-12 space-y-12">

        {/* 🔙 BACK BUTTON */}
        <button
          onClick={() => navigate("/admin")}
          className="w-fit px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 transition text-sm">
          ← Back to Admin Dashboard
        </button>

        {/* REQUESTS */}
        <div>
          <h2 className="text-2xl font-bold mb-4">🔔 Rental Requests</h2>

          <div className="bg-white/10 rounded-3xl overflow-hidden border border-white/20">
            <div className="grid grid-cols-4 p-4 font-bold text-sm text-gray-300">
              <span>User</span>
              <span>Book</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {requests.map(r => (
              <div key={r._id} className="grid grid-cols-4 p-4 border-t border-white/10 items-center">
                <span>{r.userId?.name}</span>
                <span>{r.bookId?.title}</span>
                <span className="text-yellow-300 capitalize">{r.status}</span>

                <div className="flex gap-3">
                  <button
                    onClick={() => approve(r._id)}
                    className="bg-green-500/40 hover:bg-green-500/70 px-4 py-1 rounded-full">
                    Approve
                  </button>
                  <button
                    onClick={() => reject(r._id)}
                    className="bg-red-500/40 hover:bg-red-500/70 px-4 py-1 rounded-full">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* HISTORY */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">📚 Rental History</h2>

            <button
              onClick={clearHistory}
              className="bg-red-500/40 hover:bg-red-500/70 px-5 py-2 rounded-full text-sm">
              Clear History
            </button>
          </div>

          <div className="bg-white/10 rounded-3xl overflow-hidden border border-white/20">
            <div className="grid grid-cols-5 p-4 font-bold text-sm text-gray-300">
              <span>User</span>
              <span>Book</span>
              <span>Status</span>
              <span>Approved On</span>
              <span>Due Date</span>
            </div>

            {history.map(r => (
              <div key={r._id} className="grid grid-cols-5 p-4 border-t border-white/10 items-center">
                <span>{r.userId?.name}</span>
                <span>{r.bookId?.title}</span>

                <span className="capitalize text-blue-300">
                  {r.status}
                </span>

                <span>
                  {r.approvedAt
                    ? new Date(r.approvedAt).toDateString()
                    : "-"}
                </span>

                <div className="flex items-center gap-3">
                  <span>
                    {r.dueDate
                      ? new Date(r.dueDate).toDateString()
                      : "-"}
                  </span>

                  {r.status === "approved" && (
                    <button
                      onClick={() => markReturned(r._id)}
                      className="ml-3 bg-yellow-500/40 hover:bg-yellow-500/70 px-3 py-1 rounded-full text-sm">
                      Mark Returned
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
