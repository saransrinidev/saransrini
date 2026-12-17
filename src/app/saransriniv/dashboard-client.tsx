"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, LogOut, LockKeyhole, Pencil, Trash2, Upload, X, Clapperboard } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "../theme-provider";

type Photo = { id: string; src: string; alt: string; caption: string; description?: string; createdAt: string };
type SessionState = "checking" | "signed-out" | "signed-in";
type GalleryCategory = "photography" | "drawing" | "movies";

export function DashboardClient() {
  const [session, setSession] = useState<SessionState>("checking");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [drawings, setDrawings] = useState<Photo[]>([]);
  const [movies, setMovies] = useState<Photo[]>([]);
  const [activeTab, setActiveTab] = useState<GalleryCategory>("photography");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  async function refreshPhotos(category: GalleryCategory) {
    const response = await fetch(`/api/photography?category=${category}`, { cache: "no-store" });
    if (!response.ok) return;
    const result = await response.json() as { photos: Photo[] };
    if (category === "drawing") setDrawings(result.photos);
    else if (category === "movies") setMovies(result.photos);
    else setPhotos(result.photos);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard/session", { cache: "no-store" })
      .then((response) => response.json())
      .then(async (result: { authenticated: boolean; configured: boolean }) => {
        if (!active) return;
        setSession(result.authenticated ? "signed-in" : "signed-out");
        if (result.authenticated) await Promise.all([refreshPhotos("photography"), refreshPhotos("drawing"), refreshPhotos("movies")]);
      })
      .catch(() => active && setSession("signed-out"));
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  function selectImage(nextFile: File | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = nextFile ? URL.createObjectURL(nextFile) : null;
    setPreview(previewUrlRef.current || "");
    setFile(nextFile);
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/dashboard/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setMessage(result.error || "Could not sign in.");
        return;
      }
      setSession("signed-in");
      setPassword("");
      await Promise.all([refreshPhotos("photography"), refreshPhotos("drawing"), refreshPhotos("movies")]);
    } catch {
      setMessage("Could not reach the dashboard. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadPhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    setBusy(true);
    setMessage("");
    const formData = new FormData();
    formData.set("title", title);
    if (activeTab === "movies") formData.set("description", description);
    formData.set("image", file);
    try {
      const response = await fetch(`/api/photography?category=${activeTab}`, { method: "POST", body: formData });
      const result = await response.json() as { photo?: Photo; error?: string };
      if (!response.ok || !result.photo) {
        setMessage(result.error || "Could not upload that image.");
        return;
      }
      if (activeTab === "drawing") setDrawings((existing) => [result.photo!, ...existing]);
      else if (activeTab === "movies") setMovies((existing) => [result.photo!, ...existing]);
      else setPhotos((existing) => [result.photo!, ...existing]);
      setTitle("");
      setDescription("");
      selectImage(null);
      formRef.current?.reset();
      setMessage(activeTab === "drawing" ? "Artwork added to your public Drawing gallery." : activeTab === "movies" ? "Movie added to your public Movies gallery." : "Photo added to your public Photography gallery.");
      window.dispatchEvent(new Event("portfolio:photography-updated"));
    } catch {
      setMessage("Could not reach the upload service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function deletePhoto(photo: Photo, category: GalleryCategory) {
    const galleryName = category === "drawing" ? "drawing gallery" : category === "movies" ? "movies gallery" : "photography gallery";
    if (!window.confirm(`Delete “${photo.caption}” from your ${galleryName}?`)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/photography?category=${category}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: photo.id }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setMessage(result.error || "Could not delete that photo.");
        return;
      }
      if (category === "drawing") setDrawings((existing) => existing.filter((item) => item.id !== photo.id));
      else if (category === "movies") setMovies((existing) => existing.filter((item) => item.id !== photo.id));
      else setPhotos((existing) => existing.filter((item) => item.id !== photo.id));
      window.dispatchEvent(new Event("portfolio:photography-updated"));
      setMessage(category === "drawing" ? "Artwork deleted from your gallery." : category === "movies" ? "Movie deleted from your gallery." : "Photo deleted from your gallery.");
    } catch {
      setMessage("Could not reach the photo service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/dashboard/logout", { method: "POST" });
    setSession("signed-out");
    setPhotos([]);
    setDrawings([]);
    setMovies([]);
  }

  return (
    <div className="paper dashboard-paper">
      <main className="column subpage dashboard-page" id="main">
        <div className="page-toolbar dashboard-toolbar">
          <Link className="text-link" href="/">← Back to portfolio</Link>
          <div className="dashboard-toolbar-actions">
            {session === "signed-in" && <button className="dashboard-signout" type="button" onClick={signOut}><LogOut size={15} /> Sign out</button>}
            <ThemeToggle />
          </div>
        </div>

        <header className="subpage-header dashboard-heading">
          <p className="eyebrow">PRIVATE SPACE</p>
          <h1>Saransriniv dashboard</h1>
          <p>Manage the photos that appear in your portfolio.</p>
        </header>

        {session === "checking" ? <p className="dashboard-status">Checking your session…</p> : null}

        {session === "signed-out" ? (
          <form className="dashboard-panel dashboard-login" onSubmit={signIn}>
            <span className="dashboard-lock-icon"><LockKeyhole size={20} /></span>
            <h2>Enter your password key</h2>
            <p>This area is only for managing your portfolio content.</p>
            <label htmlFor="dashboard-password">Password</label>
            <input id="dashboard-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {message && <p className="dashboard-message" role="alert">{message}</p>}
            <button className="dashboard-primary-button" type="submit" disabled={busy}><LockKeyhole size={16} /> {busy ? "Checking…" : "Unlock dashboard"}</button>
          </form>
        ) : null}

        {session === "signed-in" ? (
          <section className="dashboard-content">
            <div className="dashboard-tabs" role="tablist" aria-label="Dashboard sections">
              <button className={`dashboard-tab${activeTab === "photography" ? " active" : ""}`} id="photography-tab" type="button" role="tab" aria-selected={activeTab === "photography"} onClick={() => { setActiveTab("photography"); setMessage(""); }}><Camera size={17} /> Photography</button>
              <button className={`dashboard-tab${activeTab === "drawing" ? " active" : ""}`} id="drawing-tab" type="button" role="tab" aria-selected={activeTab === "drawing"} onClick={() => { setActiveTab("drawing"); setMessage(""); }}><Pencil size={17} /> Drawing</button>
              <button className={`dashboard-tab${activeTab === "movies" ? " active" : ""}`} id="movies-tab" type="button" role="tab" aria-selected={activeTab === "movies"} onClick={() => { setActiveTab("movies"); setMessage(""); }}><Clapperboard size={17} /> Movies</button>
            </div>

            <section className="dashboard-panel dashboard-upload-panel" role="tabpanel" aria-labelledby={`${activeTab}-tab`}>
              <div className="dashboard-section-heading"><span className="dashboard-lock-icon"><ImagePlus size={20} /></span><div><h2>{activeTab === "drawing" ? "Add artwork" : activeTab === "movies" ? "Add a movie" : "Add a photo"}</h2><p>It will appear in the public {activeTab === "drawing" ? "Drawing" : activeTab === "movies" ? "Movies" : "Photography"} gallery.</p></div></div>
              <form ref={formRef} className="dashboard-upload-form" onSubmit={uploadPhoto}>
                <label htmlFor="photo-title">{activeTab === "movies" ? "Movie name" : "Title"}</label>
                <input id="photo-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={activeTab === "movies" ? "Meiyazhagan" : "A quiet street scene"} maxLength={80} required />
                {activeTab === "movies" && <><label htmlFor="movie-description">About this movie</label><textarea id="movie-description" className="dashboard-textarea" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Write what you liked, a short note, or why it matters to you…" maxLength={2000} required /></>}
                <label htmlFor="photo-file">Image</label>
                <label className={`dashboard-file-picker${file ? " has-file" : ""}`} htmlFor="photo-file">
                  {preview ? <Image src={preview} alt="Selected image preview" width={58} height={58} unoptimized /> : <span className="dashboard-upload-icon"><Upload size={22} /></span>}
                  <span><strong>{file ? file.name : "Choose an image"}</strong><small>JPG, PNG, WebP, GIF or AVIF · up to 12 MB</small></span>
                  {file && <button className="dashboard-file-clear" type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); selectImage(null); }} aria-label="Remove selected image"><X size={16} /></button>}
                </label>
                <input className="visually-hidden" id="photo-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(event) => selectImage(event.target.files?.[0] ?? null)} required={!file} />
                {message && <p className="dashboard-message" role="status">{message}</p>}
                <button className="dashboard-primary-button" type="submit" disabled={busy || !file || (activeTab === "movies" && !description.trim())}><ImagePlus size={16} /> {busy ? "Uploading…" : activeTab === "drawing" ? "Add to drawing" : activeTab === "movies" ? "Add movie" : "Add to photography"}</button>
              </form>
            </section>

            <section className="dashboard-existing" aria-labelledby="uploaded-photos-title">
              <div className="dashboard-section-heading compact"><div><h2 id="uploaded-photos-title">{activeTab === "drawing" ? "Uploaded artwork" : activeTab === "movies" ? "Movies" : "Uploaded photos"}</h2><p>{(activeTab === "drawing" ? drawings : activeTab === "movies" ? movies : photos).length} {(activeTab === "drawing" ? drawings : activeTab === "movies" ? movies : photos).length === 1 ? "item" : "items"} added through this dashboard</p></div></div>
              {message && <p className="dashboard-message" role="status">{message}</p>}
              {(activeTab === "drawing" ? drawings : activeTab === "movies" ? movies : photos).length ? <div className="dashboard-photo-grid">{(activeTab === "drawing" ? drawings : activeTab === "movies" ? movies : photos).map((photo) => <article className="dashboard-photo-card" key={photo.id}><Image src={photo.src} alt={photo.alt} width={300} height={225} unoptimized /><div className="dashboard-photo-card-footer"><p>{photo.caption}</p><button className="dashboard-photo-delete" type="button" onClick={() => void deletePhoto(photo, activeTab)} disabled={busy} aria-label={`Delete ${photo.caption}`} title="Delete item"><Trash2 size={15} /></button></div>{activeTab === "movies" && <p className="dashboard-movie-description">{photo.description}</p>}</article>)}</div> : <p className="dashboard-empty">{activeTab === "drawing" ? "No drawings yet. Your artwork will appear here after you upload it." : activeTab === "movies" ? "No movies yet. Add one above to build your wall." : "Your uploads will appear here."}</p>}
            </section>
          </section>
        ) : null}

        <footer><span>© 2026 Saransriniv</span><a href="#main">Back to top</a></footer>
      </main>
    </div>
  );
}
