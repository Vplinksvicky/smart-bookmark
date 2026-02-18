"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    getUser();
    loadBookmarks();
  }, []);

  async function getUser() {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
  }

  async function login() {
    await supabase.auth.signInWithOAuth({ provider: "google" });
  }

  async function loadBookmarks() {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .order("created_at", { ascending: false });

    setBookmarks(data || []);
  }

  async function addBookmark() {
    if (!url || !title) {
      alert("Enter URL and Title");
      return;
    }

    await supabase.from("bookmarks").insert({
      url,
      title,
    });

    setUrl("");
    setTitle("");
    loadBookmarks();
  }

  async function deleteBookmark(id: string) {
    await supabase.from("bookmarks").delete().eq("id", id);
    loadBookmarks();
  }

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <button
          onClick={login}
          className="px-6 py-3 bg-black text-white rounded-xl"
        >
          Login with Google
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Smart Bookmark App</h1>

      <div className="flex gap-2 mb-4">
        <input
          placeholder="URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="border p-2 w-full"
        />
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 w-full"
        />
        <button
          onClick={addBookmark}
          className="bg-blue-600 text-white px-4"
        >
          Add
        </button>
      </div>

      {bookmarks.map((b) => (
        <div
          key={b.id}
          className="flex justify-between border p-2 mb-2"
        >
          <a href={b.url} target="_blank">
            {b.title}
          </a>

          <button
            onClick={() => deleteBookmark(b.id)}
            className="text-red-600"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
