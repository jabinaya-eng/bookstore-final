import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";

export default function AdminRentals() {
  const [rentals, setRentals] = useState([]);

  const load = async () => {
    const res = await API.get("/rentals");
    setRentals(res.data);
  };

  useEffect(() => { load(); }, []);

  const approve = async(id)=>{
    await API.put(`/rentals/approve/${id}`);
    load();
  };

  const reject = async(id)=>{
    await API.put(`/rentals/reject/${id}`);
    load();
  };

  const markReturned = async(id)=>{
    await API.put(`/rentals/return/${id}`);
    load();
  };

  const requests = rentals.filter(r=>r.status==="requested");
  const history = rentals.filter(r=>r.status!=="requested");

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-black text-white">
      <Sidebar />

      <div className="flex-1 p-12 space-y-12">

        {/* REQUESTS TABLE */}
        <div>
          <h2 className="text-2xl font-bold mb-4">🔔 Rental Requests</h2>

          <div className="bg-white/10 rounded-3xl overflow-hidden border border-white/20">
            <div className="grid grid-cols-4 p-4 font-bold text-sm text-gray-300">
              <span>User</span>
              <span>Book</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {requests.map(r=>(
              <div key={r._id} className="grid grid-cols-4 p-4 border-t border-white/10 items-center">
                <span>{r.userId?.name}</span>
                <span>{r.bookId?.title}</span>
                <span className="text-yellow-300 capitalize">{r.status}</span>

                <div className="flex gap-3">
                  <button onClick={()=>approve(r._id)}
                    className="bg-green-500/40 hover:bg-green-500/70 px-4 py-1 rounded-full">
                    Accept
                  </button>
                  <button onClick={()=>reject(r._id)}
                    className="bg-red-500/40 hover:bg-red-500/70 px-4 py-1 rounded-full">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* HISTORY TABLE */}
        <div>
          <h2 className="text-2xl font-bold mb-4">📚 Rental History</h2>

          <div className="bg-white/10 rounded-3xl overflow-hidden border border-white/20">
            <div className="grid grid-cols-4 p-4 font-bold text-sm text-gray-300">
              <span>Book</span>
              <span>Status</span>
              <span>Approved</span>
              <span>Due Date</span>
            </div>

            {history.map(r=>(
              <div key={r._id} className="grid grid-cols-4 p-4 border-t border-white/10 items-center">
                <span>{r.bookId?.title}</span>
                <span className="capitalize text-blue-300">{r.status}</span>
                <span>{r.approvedAt ? new Date(r.approvedAt).toDateString() : "-"}</span>
                <span>{r.dueDate ? new Date(r.dueDate).toDateString() : "-"}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
