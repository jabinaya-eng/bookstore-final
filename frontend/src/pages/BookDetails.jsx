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
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  const load = async () => {
    try {
      const res = await API.get(`/books/${id}`);
      setBook(res.data);

      const prof = await API.get("/users/profile");
      const r = prof.data.rentals.find(x => x.bookId?._id === id);
      setRentStatus(r?.status || null);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { load(); }, [id]);

  // Rent / Return
  const rentBook = async () => {
    try {
      await API.post(`/users/rent/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to rent book");
    }
  };

  const returnBook = async () => {
    try {
      await API.post(`/users/return/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to return book");
    }
  };

  // COMMENTS
  const sendComment = async () => {
    if (!text.trim()) return;
    try {
      await API.post(`/books/comment/${id}`, { text });
      setText("");
      load();
    } catch (err) {
      alert("Failed to post comment");
    }
  };

  const updateComment = async () => {
    if (!editText.trim()) return;
    try {
      await API.put(`/books/comment/${id}/${editId}`, { text: editText });
      setEditId(null);
      setEditText("");
      load();
    } catch (err) {
      alert("Failed to update comment");
    }
  };

  const deleteComment = async (cid) => {
    try {
      await API.delete(`/books/comment/${id}/${cid}`);
      load();
    } catch (err) {
      alert("Failed to delete comment");
    }
  };

  if (!book) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-indigo-950 to-purple-950 text-white p-10">

      {/* Back Button */}
      <button onClick={() => nav(-1)}
        className="flex items-center gap-2 mb-8 text-white/70 hover:text-white">
        <FaArrowLeft /> Back
      </button>

      {/* Book Details */}
      <div className="max-w-6xl mx-auto bg-white/10 rounded-3xl grid md:grid-cols-2 overflow-hidden">
        <img src={book.image} className="w-full h-full object-cover" />

        <div className="p-10 space-y-4">
          <h1 className="text-4xl font-bold">{book.title}</h1>
          <p className="text-purple-300 font-semibold">Author: {book.author}</p>
          <p className="text-purple-300 font-semibold">Genre: {book.genre}</p>
          <p className="text-purple-300 font-semibold">ISBN: {book.isbn}</p>
          <p className="mt-4">{book.description}</p>

          {/* Rent / Return Buttons */}
          {!rentStatus && book.stock > 0 && (
            <button onClick={rentBook} className="bg-indigo-600 px-8 py-2 rounded-full mt-4">
              Rent
            </button>
          )}

          {rentStatus === "requested" && (
            <span className="text-yellow-400 font-semibold mt-4 block">
              Request Pending
            </span>
          )}

          {rentStatus === "approved" && (
            <button onClick={returnBook} className="bg-yellow-500 px-8 py-2 rounded-full mt-4">
              Return
            </button>
          )}

          {book.stock === 0 && !rentStatus && (
            <span className="text-red-400 font-semibold mt-4 block">
              Out of Stock
            </span>
          )}
        </div>
      </div>

      {/* COMMENTS */}
      <div className="max-w-4xl mx-auto mt-12 bg-white/10 rounded-3xl p-6 space-y-4">
        <h2 className="text-xl font-bold">Comments</h2>

        <textarea value={text} onChange={e => setText(e.target.value)}
          placeholder="Write comment..."
          className="w-full p-3 bg-black/30 rounded-xl" />

        <button onClick={sendComment}
          className="bg-purple-600 px-6 py-2 rounded-full">
          Post Comment
        </button>

        {book.comments?.map(c => (
          <div key={c._id} className="bg-black/40 p-4 rounded-xl">
            <div className="flex justify-between items-center">
              <b>{c.user?.name || "User"}</b>

              {(c.user?._id === userId || isAdmin) && (
                <div className="flex gap-3 cursor-pointer">
                  <FaEdit onClick={() => { setEditId(c._id); setEditText(c.text); }} />
                  <FaTrash onClick={() => deleteComment(c._id)} />
                </div>
              )}
            </div>

            {editId === c._id ? (
              <>
                <textarea value={editText} onChange={e => setEditText(e.target.value)}
                  className="w-full bg-black/30 rounded mt-2" />
                <button onClick={updateComment}
                  className="bg-green-600 px-3 py-1 rounded-full mt-2">
                  Save
                </button>
              </>
            ) : (
              <p>{c.text}</p>
            )}

            <p className="text-xs text-white/50 mt-1">
              {new Date(c.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
