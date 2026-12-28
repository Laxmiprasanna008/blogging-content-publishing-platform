import { useEffect, useState } from "react";
import "./App.css";

const sampleBlogs = [
  {
    id: 1,
    title: "The Art of Doing Nothing and Still Being Busy 😂",
    category: "Lifestyle",
    content:
      "Have you ever planned to finish ten tasks in one day but ended up doing absolutely nothing?\n\nSometimes, we wake up with great motivation. We decide to clean our room, study, exercise and become a completely new person.\n\nBut then we check our phone for five minutes. Suddenly, three hours have passed!\n\nLife is not a competition to see who stays busy the longest. Sometimes, relaxing is also important.\n\nIf you completed at least one task today, congratulations! If not, there is always tomorrow. 😂",
    status: "Published",
    versions: [
      {
        title: "The Art of Doing Nothing and Still Being Busy 😂",
        category: "Lifestyle",
        content:
          "Have you ever planned to finish ten tasks in one day but ended up doing absolutely nothing?\n\nSometimes, we wake up with great motivation. We decide to clean our room, study, exercise and become a completely new person.\n\nBut then we check our phone for five minutes. Suddenly, three hours have passed!\n\nLife is not a competition to see who stays busy the longest. Sometimes, relaxing is also important.\n\nIf you completed at least one task today, congratulations! If not, there is always tomorrow. 😂",
        date: new Date().toLocaleString(),
      },
    ],
  },
  {
    id: 2,
    title: "A Perfect Weekend with Friends",
    category: "Friendship",
    content:
      "The best weekends are not always about expensive trips or fancy restaurants.\n\nSometimes, all we need is good friends, lots of laughter, tasty food and beautiful memories.\n\nA simple day can become unforgettable when we spend it with the right people.",
    status: "Draft",
    versions: [
      {
        title: "A Perfect Weekend with Friends",
        category: "Friendship",
        content:
          "The best weekends are not always about expensive trips or fancy restaurants.\n\nSometimes, all we need is good friends, lots of laughter, tasty food and beautiful memories.\n\nA simple day can become unforgettable when we spend it with the right people.",
        date: new Date().toLocaleString(),
      },
    ],
  },
];

function App() {
  const [page, setPage] = useState("home");
  const [blogs, setBlogs] = useState(() => {
    const savedBlogs = localStorage.getItem("blogspace-blogs");
    return savedBlogs ? JSON.parse(savedBlogs) : sampleBlogs;
  });

  const [user, setUser] = useState("");
  const [selectedBlogId, setSelectedBlogId] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Lifestyle");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem("blogspace-blogs", JSON.stringify(blogs));
  }, [blogs]);

  const selectedBlog = blogs.find(
    (blog) => blog.id === selectedBlogId
  );

  const publishedBlogs = blogs.filter(
    (blog) => blog.status === "Published"
  );

  const draftBlogs = blogs.filter(
    (blog) => blog.status === "Draft"
  );

  function openCreate() {
    setSelectedBlogId(null);
    setTitle("");
    setCategory("Lifestyle");
    setContent("");
    setPage("editor");
  }

  function openEdit(blog) {
    setSelectedBlogId(blog.id);
    setTitle(blog.title);
    setCategory(blog.category);
    setContent(blog.content);
    setPage("editor");
  }

  function saveBlog() {
    if (!title.trim() || !content.trim()) {
      alert("Please enter both a title and blog content.");
      return;
    }

    if (selectedBlogId !== null) {
      const updatedBlogs = blogs.map((blog) => {
        if (blog.id === selectedBlogId) {
          const hasChanges =
            blog.title !== title ||
            blog.category !== category ||
            blog.content !== content;

          if (!hasChanges) {
            return blog;
          }

          const newVersion = {
            title,
            category,
            content,
            date: new Date().toLocaleString(),
          };

          return {
            ...blog,
            title,
            category,
            content,
            versions: [...blog.versions, newVersion],
          };
        }

        return blog;
      });

      setBlogs(updatedBlogs);
    } else {
      const newBlog = {
        id: Date.now(),
        title,
        category,
        content,
        status: "Draft",
        versions: [
          {
            title,
            category,
            content,
            date: new Date().toLocaleString(),
          },
        ],
      };

      setBlogs([...blogs, newBlog]);
    }

    setPage("dashboard");
  }

  function publishBlog(id) {
    const updatedBlogs = blogs.map((blog) =>
      blog.id === id ? { ...blog, status: "Published" } : blog
    );

    setBlogs(updatedBlogs);
  }

  // DELETE FEATURE
  function deleteBlog(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this blog? This action cannot be undone."
    );

    if (!confirmDelete) {
      return;
    }

    const updatedBlogs = blogs.filter((blog) => blog.id !== id);

    setBlogs(updatedBlogs);
    setPage("dashboard");
  }

  function openHistory(blog) {
    setSelectedBlogId(blog.id);
    setPage("history");
  }

  function restoreVersion(version) {
    const confirmRestore = window.confirm(
      "Do you want to restore this version?"
    );

    if (!confirmRestore) return;

    const updatedBlogs = blogs.map((blog) => {
      if (blog.id === selectedBlogId) {
        const restoredVersion = {
          title: version.title,
          category: version.category,
          content: version.content,
          date: new Date().toLocaleString(),
        };

        return {
          ...blog,
          title: version.title,
          category: version.category,
          content: version.content,
          versions: [...blog.versions, restoredVersion],
        };
      }

      return blog;
    });

    setBlogs(updatedBlogs);
  }

  function login(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const name = formData.get("name");

    if (name.trim()) {
      setUser(name);
      setPage("dashboard");
    }
  }

  function logout() {
    setUser("");
    setPage("home");
  }

  const filteredBlogs = publishedBlogs.filter((blog) => {
    const searchText = search.toLowerCase();

    return (
      blog.title.toLowerCase().includes(searchText) ||
      blog.category.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo" onClick={() => setPage("home")}>
          <span className="logo-icon">B</span>
          <span>BlogSpace</span>
        </div>

        <nav>
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("explore")}>Explore</button>

          {user ? (
            <>
              <button onClick={() => setPage("dashboard")}>
                Dashboard
              </button>
              <button className="nav-login" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="nav-login"
              onClick={() => setPage("login")}
            >
              Login
            </button>
          )}
        </nav>
      </header>

      <main>
        {/* HOME PAGE */}
        {page === "home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="eyebrow">YOUR STORIES MATTER</span>
                <h1>
                  Every story deserves
                  <br />
                  a <span>beautiful space.</span>
                </h1>
                <p>
                  Write your thoughts, share your experiences and
                  keep every version of your story.
                </p>

                <div className="hero-buttons">
                  <button className="primary-btn" onClick={openCreate}>
                    Start Writing
                  </button>
                  <button
                    className="secondary-btn"
                    onClick={() => setPage("explore")}
                  >
                    Explore Blogs
                  </button>
                </div>
              </div>

              <div className="hero-art">
                <div className="art-card">
                  <span>✍️</span>
                  <h3>Your ideas.</h3>
                  <h3>Your words.</h3>
                  <h3>Your story.</h3>
                  <p>Write something wonderful today.</p>
                </div>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">READ SOMETHING NEW</span>
                  <h2>Latest stories</h2>
                </div>
                <button
                  className="text-btn"
                  onClick={() => setPage("explore")}
                >
                  View all →
                </button>
              </div>

              <div className="blog-grid">
                {publishedBlogs.slice(0, 3).map((blog) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    onEdit={openEdit}
                    onDelete={deleteBlog}
                    onHistory={openHistory}
                    onPublish={publishBlog}
                    showActions={false}
                  />
                ))}
              </div>
            </section>
          </>
        )}

        {/* LOGIN PAGE */}
        {page === "login" && (
          <section className="form-page">
            <form className="account-form" onSubmit={login}>
              <span className="eyebrow">WELCOME BACK</span>
              <h2>Login to BlogSpace</h2>
              <p>Enter your name to open the demo dashboard.</p>

              <label>Your name</label>
              <input
                name="name"
                type="text"
                placeholder="Enter your name"
                required
              />

              <button className="primary-btn full-btn" type="submit">
                Login
              </button>

              <p className="small-note">
                This is a frontend demo login, not real authentication.
              </p>
            </form>
          </section>
        )}

        {/* DASHBOARD PAGE */}
        {page === "dashboard" && (
          <section className="section dashboard">
            <div className="dashboard-heading">
              <div>
                <span className="eyebrow">YOUR WORKSPACE</span>
                <h2>Welcome, {user || "Writer"}!</h2>
                <p>Manage your stories in one place.</p>
              </div>

              <button className="primary-btn" onClick={openCreate}>
                + Create New Blog
              </button>
            </div>

            <div className="stats-grid">
              <StatCard number={blogs.length} label="My Blogs" />
              <StatCard
                number={publishedBlogs.length}
                label="Published"
              />
              <StatCard number={draftBlogs.length} label="Drafts" />
            </div>

            <div className="section-heading">
              <h2>My Blogs</h2>
            </div>

            {blogs.length === 0 ? (
              <div className="empty-state">
                <h3>No blogs yet!</h3>
                <p>Create your first blog to get started.</p>
                <button className="primary-btn" onClick={openCreate}>
                  Create Blog
                </button>
              </div>
            ) : (
              <div className="blog-grid">
                {blogs.map((blog) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    onEdit={openEdit}
                    onDelete={deleteBlog}
                    onHistory={openHistory}
                    onPublish={publishBlog}
                    showActions={true}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* CREATE / EDIT BLOG PAGE */}
        {page === "editor" && (
          <section className="section editor-section">
            <span className="eyebrow">YOUR WRITING SPACE</span>
            <h2>
              {selectedBlogId !== null ? "Edit Blog" : "Create New Blog"}
            </h2>

            <div className="editor-form">
              <label>Blog Title</label>
              <input
                type="text"
                placeholder="Enter your blog title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />

              <label>Category</label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option>Lifestyle</option>
                <option>Technology</option>
                <option>Travel</option>
                <option>Food</option>
                <option>Friendship</option>
                <option>Sports</option>
                <option>Education</option>
                <option>Other</option>
              </select>

              <label>Blog Content</label>
              <textarea
                rows="12"
                placeholder="Start writing your story here..."
                value={content}
                onChange={(event) => setContent(event.target.value)}
              />

              <div className="editor-buttons">
                <button className="primary-btn" onClick={saveBlog}>
                  Save Blog
                </button>
                <button
                  className="secondary-btn"
                  onClick={() => setPage("dashboard")}
                >
                  Cancel
                </button>
              </div>
            </div>
          </section>
        )}

        {/* EXPLORE PAGE */}
        {page === "explore" && (
          <section className="section">
            <span className="eyebrow">DISCOVER STORIES</span>
            <h2>Explore Blogs</h2>
            <p>Find stories written by our community.</p>

            <input
              className="search-input"
              type="text"
              placeholder="Search by title or category..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <div className="blog-grid">
              {filteredBlogs.length > 0 ? (
                filteredBlogs.map((blog) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    onEdit={openEdit}
                    onDelete={deleteBlog}
                    onHistory={openHistory}
                    onPublish={publishBlog}
                    showActions={false}
                  />
                ))
              ) : (
                <div className="empty-state">
                  <h3>No stories found</h3>
                  <p>Try searching with another word.</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* VERSION HISTORY PAGE */}
        {page === "history" && selectedBlog && (
          <section className="section history-section">
            <span className="eyebrow">YOUR BLOG HISTORY</span>
            <h2>Version History</h2>
            <p>
              Previous saved versions of: <strong>{selectedBlog.title}</strong>
            </p>

            <div className="history-list">
              {[...selectedBlog.versions].reverse().map((version, index) => (
                <div className="history-card" key={index}>
                  <div>
                    <span className="version-label">
                      Version {selectedBlog.versions.length - index}
                    </span>
                    <h3>{version.title}</h3>
                    <p>{version.category}</p>
                    <small>Saved: {version.date}</small>
                  </div>

                  <button
                    className="secondary-btn"
                    onClick={() => restoreVersion(version)}
                  >
                    Restore This Version
                  </button>
                </div>
              ))}
            </div>

            <button
              className="secondary-btn back-btn"
              onClick={() => setPage("dashboard")}
            >
              ← Back to Dashboard
            </button>
          </section>
        )}
      </main>

      <footer>
        <h3>BlogSpace</h3>
        <p>Write your story. Save every version. Share your ideas.</p>
        <small>© 2026 BlogSpace. All rights reserved.</small>
      </footer>
    </div>
  );
}

function BlogCard({
  blog,
  onEdit,
  onDelete,
  onHistory,
  onPublish,
  showActions,
}) {
  return (
    <article className="blog-card">
      <div className="blog-card-top">
        <span className="category-tag">{blog.category}</span>
        <span
          className={
            blog.status === "Published" ? "status published" : "status draft"
          }
        >
          {blog.status}
        </span>
      </div>

      <h3>{blog.title}</h3>
      <p className="blog-excerpt">
        {blog.content.length > 130
          ? blog.content.substring(0, 130) + "..."
          : blog.content}
      </p>

      <div className="blog-card-bottom">
        <span>{blog.versions.length} version(s)</span>
      </div>

      {showActions && (
        <div className="card-actions">
          <button className="small-btn" onClick={() => onEdit(blog)}>
            Edit
          </button>

          <button
            className="small-btn"
            onClick={() => onHistory(blog)}
          >
            View History
          </button>

          {blog.status === "Draft" && (
            <button
              className="small-btn publish-btn"
              onClick={() => onPublish(blog.id)}
            >
              Publish
            </button>
          )}

          {/* DELETE BUTTON */}
          <button
            className="small-btn delete-btn"
            onClick={() => onDelete(blog.id)}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
}

function StatCard({ number, label }) {
  return (
    <div className="stat-card">
      <h3>{number}</h3>
      <p>{label}</p>
    </div>
  );
}

export default App;