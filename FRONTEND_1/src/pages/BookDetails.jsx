import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { FaArrowLeft, FaEdit, FaTrash } from "react-icons/fa";

export default function BookDetails() {
  const { id } = useParams();
  const nav = useNavigate();

  const [book, setBook] = useState(null);
  const [rentStatus, setRentStatus] = useState(null);
  const [text, setText] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  const userId = localStorage.getItem("userId");
  const isAdmin = localStorage.getItem("isAdmin")==="true";

  const load = async () => {
    const res = await API.get(`/books/${id}`);
    setBook(res.data);

    const profile = await API.get("/users/profile");
    const r = profile.data.rentals.find(x=>x.bookId?._id===id);
    setRentStatus(r ? "approved" : null);
  };

  useEffect(() => { load(); }, []);

  // RENT / RETURN
  const handleRent = async () => {
    await API.post(`/users/rent/${id}`);
    alert("Rental request sent!");
  };

  const handleReturn = async () => {
    await API.post(`/users/return/${id}`);
    alert("Book returned!");
    load();
  };

  // ✅ CORRECT COMMENT APIs
  const sendComment = async () => {
    if (!text.trim()) return;
    await API.post(`/books/comment/${id}`, { text });
    setText("");
    load();
  };

  const updateComment = async () => {
    await API.put(`/books/comment/${id}/${editId}`, { text: editText });
    setEditId(null);
    setEditText("");
    load();
  };

  const deleteComment = async (cid) => {
    await API.delete(`/books/comment/${id}/${cid}`);
    load();
  };

  if (!book) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-indigo-950 to-purple-950 text-white p-10">

      <button onClick={() => nav(-1)} className="flex items-center gap-2 mb-8 text-white/70 hover:text-white">
        <FaArrowLeft /> Back
      </button>

      <div className="max-w-6xl mx-auto bg-white/10 rounded-3xl grid md:grid-cols-2 overflow-hidden">
        <img src={book.image} className="w-full h-full object-cover"/>

        <div className="p-10 space-y-4">
          <h1 className="text-4xl font-bold">{book.title}</h1>
          <p className="text-purple-300">{book.author}</p>
          <p>{book.description}</p>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>Genre: {book.genre}</div>
            <div>Category: {book.category}</div>
            <div>ISBN: {book.isbn}</div>
            <div>Stock: {book.stock}</div>
          </div>

          {!rentStatus && (
            <button onClick={handleRent} className="bg-indigo-600 px-8 py-2 rounded-full">Request Rent</button>
          )}

          {rentStatus==="approved" && (
            <button onClick={handleReturn} className="bg-yellow-500 px-8 py-2 rounded-full">Return Book</button>
          )}
        </div>
      </div>

      {/* COMMENTS */}
      <div className="max-w-4xl mx-auto mt-12 bg-white/10 rounded-3xl p-6 space-y-4">
        <h2 className="text-xl font-bold">Comments</h2>

        <textarea value={text} onChange={e=>setText(e.target.value)}
          placeholder="Write comment..." className="w-full p-3 bg-black/30 rounded-xl"/>

        <button onClick={sendComment} className="bg-purple-600 px-6 py-2 rounded-full">
          Post Comment
        </button>

        {book.comments?.map(c=>(
          <div key={c._id} className="bg-black/40 p-4 rounded-xl">
            <div className="flex justify-between">
              <b>{c.user?.name || "User"}</b>

              {(c.user?._id===userId || isAdmin) && (
                <div className="flex gap-3">
                  <FaEdit onClick={()=>{setEditId(c._id); setEditText(c.text);}}/>
                  <FaTrash onClick={()=>deleteComment(c._id)}/>
                </div>
              )}
            </div>

            {editId===c._id ? (
              <>
                <textarea value={editText} onChange={e=>setEditText(e.target.value)}
                  className="w-full bg-black/30 rounded mt-2"/>
                <button onClick={updateComment} className="bg-green-600 px-3 py-1 rounded-full mt-2">Save</button>
              </>
            ) : (
              <p>{c.text}</p>
            )}

            <p className="text-xs text-white/50">
              {new Date(c.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
