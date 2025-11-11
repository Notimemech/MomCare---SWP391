import { CommentList } from "./CommentList";
import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { FavoriteButton } from "../../components/Favorite/FavoriteButton";
import { ShareModal } from "../../components/Share/ShareModal";
import { LuShare2 } from "react-icons/lu";

import EmojiPicker from "emoji-picker-react";
import { RiEmotionHappyLine, RiAttachmentLine } from "react-icons/ri";
import toast from "react-hot-toast";

export const BlogDetails = () => {
  const { id } = useParams();
  const { infoUser } = useAuth();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [comments, setComments] = useState([]);
  const [newCommentContent, setNewCommentContent] = useState("");
  const [dataRelatedBlog, setDataRelatedBlog] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentUrl = window.location.href;

  // State cho comment
  const [showEmoji, setShowEmoji] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const loadComments = useCallback(() => {
    fetch(`${process.env.REACT_APP_API_URL}/comments/${id}/comments`)
      .then((res) => res.json())
      .then((result) => setComments(result.data || []))
      .catch((err) => console.error("Lỗi load comments:", err));
  }, [id]);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/blog/${id}`)
      .then((res) => res.json())
      .then((result) => setBlog(result.data || null))
      .catch((err) => console.error("Lỗi load blog:", err));

    loadComments();
  }, [id, loadComments]);

  const handleUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const decodeHTML = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim() && !file) return;

    setIsUploading(true);
    let imageUrl = null;

    if (file) {
      try {
        const uploadData = new FormData();
        uploadData.append("file", file);

        const res = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
          method: "POST",
          body: uploadData,
        });

        const data = await res.json();
        if (data.location) {
          imageUrl = data.location;
        } else {
          throw new Error("Upload thất bại, không nhận được location.");
        }
      } catch (uploadError) {
        console.error("Lỗi upload ảnh:", uploadError);
        toast.error("Lỗi khi tải ảnh lên!");
        setIsUploading(false);
        return;
      }
    }

    try {
      await fetch(`${process.env.REACT_APP_API_URL}/comments/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          content: newCommentContent.trim() || null,
          image: imageUrl,
        }),
      });

      setNewCommentContent("");
      setFile(null);
      setPreview(null);
      setShowEmoji(false);
      loadComments();
    } catch (commentError) {
      console.error("Lỗi gửi bình luận:", commentError);
      toast.error("Lỗi khi gửi bình luận.");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const fetchRelatedBlogs = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/blog`);
        const data = await res.json();
        setRelatedBlogs(data.data || []);
      } catch (err) {
        console.error("Fetch blogs error:", err);
      }
    };

    fetchRelatedBlogs();
  }, [id]);

  useEffect(() => {
    if (!relatedBlogs.length || !blog) return;

    const indexCurrentBlog = relatedBlogs.findIndex(
      (b) => b.ContentID === blog.ContentID
    );

    const next1 =
      indexCurrentBlog > 0 ? relatedBlogs[indexCurrentBlog - 1] : null;
    const next2 =
      indexCurrentBlog > 1 ? relatedBlogs[indexCurrentBlog - 2] : null;
    const next3 =
      indexCurrentBlog > 2 ? relatedBlogs[indexCurrentBlog - 3] : null;
    const prev1 =
      indexCurrentBlog < relatedBlogs.length - 1
        ? relatedBlogs[indexCurrentBlog + 1]
        : null;
    const prev2 =
      indexCurrentBlog < relatedBlogs.length - 2
        ? relatedBlogs[indexCurrentBlog + 2]
        : null;
    const prev3 =
      indexCurrentBlog < relatedBlogs.length - 3
        ? relatedBlogs[indexCurrentBlog + 3]
        : null;

    setDataRelatedBlog({
      ...(prev3 && { prev3 }),
      ...(prev2 && { prev2 }),
      ...(prev1 && { prev1 }),
      ...(next1 && { next1 }),
      ...(next2 && { next2 }),
      ...(next3 && { next3 }),
    });
  }, [relatedBlogs, blog]);

  if (!blog) return <p className="text-center py-5">⏳ Đang tải...</p>;

  return (
    <>
      <div className="page-content bg-white" style={{ paddingTop: "100px" }}>
        {/* ===== Banner ===== */}
        <div className="banner-wraper">
          <div
            className="page-banner"
            style={{ backgroundImage: "url(/assets/images/banner/img1.jpg)" }}
          >
            <div className="container">
              <div className="page-banner-entry text-center">
                <h1>{blog.Title}</h1>
                <nav aria-label="breadcrumb" className="breadcrumb-row">
                  <ul className="breadcrumb">
                    <li className="breadcrumb-item">
                      <Link to="/">Home</Link>
                    </li>
                    <li className="breadcrumb-item">
                      <Link to="/blog">Blog</Link>
                    </li>
                    <li className="breadcrumb-item active">{blog.Title}</li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Nội dung chính ===== */}
        <section className="section-area section-sp1">
          <div className="container">
            <div className="row">
              {/* ===== Cột chính ===== */}
              <div className="col-lg-8 col-md-7">
                <article className="blog-single">
                  {/*Yêu thích trên ảnh */}
                  <div
                    className="ttr-post-media"
                    style={{ position: "relative" }}
                  >
                    <img
                      src={blog.Image || "/assets/images/blog/default/pic1.jpg"}
                      alt={blog.Title}
                      className="w-100"
                    />
                    <FavoriteButton contentId={blog.ContentID} />
                  </div>

                  <div className="ttr-post-info">
                    <ul className="media-post">
                      <li>
                        <i className="fa fa-calendar"></i>{" "}
                        {new Date(blog.CreatedAt).toLocaleDateString("vi-VN")}
                      </li>
                    </ul>

                    {/* nút Share ở đây */}
                    <div
                      className="ttr-post-title"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "15px",
                      }}
                    >
                      <h2 className="post-title">{blog.Title}</h2>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexShrink: 0,
                          position: "relative",
                          top: "10px",
                        }}
                      >
                        <button
                          onClick={() => setIsModalOpen(true)}
                          title="Chia sẻ bài viết"
                          style={{
                            background: "rgba(230, 235, 245, 0.8)",
                            border: "none",
                            borderRadius: "50%",
                            width: "40px",
                            height: "40px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            color: "#1f2278",
                          }}
                        >
                          <LuShare2 size={20} />
                        </button>
                      </div>
                    </div>

                    {/* Mô tả bài viết */}
                    <div className="ttr-post-text text">
                      <div
                        dangerouslySetInnerHTML={{ __html: blog.Description }}
                      ></div>
                    </div>
                  </div>
                </article>

                {/* ===== Bình luận ===== */}
                <div className="comments-area" id="comments">
                  <h4 className="comments-title">
                    Bình luận ({comments.length})
                  </h4>

                  <CommentList
                    comments={comments}
                    postId={id}
                    reloadComments={loadComments}
                  />

                  {/* Form bình luận gốc */}
                  {infoUser ? (
                    <div
                      className="comment-respond mt-4"
                      style={{ position: "relative" }}
                    >
                      <h4 className="comment-reply-title">Để lại bình luận</h4>

                      {/* Hiển thị preview ảnh */}
                      {preview && (
                        <div
                          style={{
                            position: "relative",
                            marginBottom: "10px",
                            width: "150px",
                          }}
                        >
                          <img
                            src={preview}
                            alt="preview"
                            style={{
                              width: "100%",
                              height: "auto",
                              borderRadius: "8px",
                              border: "1px solid #ddd",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setPreview(null);
                              setFile(null);
                            }}
                            style={{
                              position: "absolute",
                              top: "-5px",
                              right: "-5px",
                              background: "white",
                              border: "1px solid #aaa",
                              borderRadius: "50%",
                              width: "24px",
                              height: "24px",
                              lineHeight: "20px",
                              cursor: "pointer",
                              fontWeight: "bold",
                            }}
                          >
                            X
                          </button>
                        </div>
                      )}

                      <form className="comment-form" onSubmit={handleSubmit}>
                        <div
                          className="form-control"
                          style={{
                            height: "auto",
                            padding: "10px 15px",
                            borderColor: "rgba(86, 90, 207, 0.3)",
                            marginBottom: "20px", // Giữ khoảng cách
                          }}
                          onClick={() => showEmoji && setShowEmoji(false)} // Tắt emoji khi click vào
                        >
                          <textarea
                            name="content"
                            placeholder="Nội dung bình luận..."
                            value={newCommentContent}
                            onChange={(e) =>
                              setNewCommentContent(e.target.value)
                            }
                            style={{
                              textTransform: "none",
                              border: "none",
                              outline: "none",
                              boxShadow: "none",
                              width: "100%",
                              resize: "vertical",
                              minHeight: "100px",
                              padding: 0,
                            }}
                            rows="4"
                          />

                          {/* Các nút Emoji và File (Bên trong wrapper) */}
                          <div
                            className="d-flex justify-content-end gap-3"
                            style={{ marginTop: "5px" }}
                          >
                            <button
                              type="button"
                              title="Đính kèm ảnh"
                              className="btn btn-link p-0"
                              onClick={() =>
                                document
                                  .getElementById("comment-file-input")
                                  .click()
                              }
                            >
                              <RiAttachmentLine size={22} color="#565acf" />
                            </button>
                            <input
                              type="file"
                              id="comment-file-input"
                              accept="image/*"
                              style={{ display: "none" }}
                              onChange={handleUploadImage}
                            />
                            <button
                              type="button"
                              title="Chọn Emoji"
                              className="btn btn-link p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowEmoji(!showEmoji);
                              }}
                            >
                              <RiEmotionHappyLine size={22} color="#565acf" />
                            </button>
                          </div>
                        </div>

                        {/* Nút gửi (Bên ngoài wrapper) */}
                        <p className="form-submit m-0">
                          <input
                            type="submit"
                            className="submit"
                            value={
                              isUploading ? "Đang gửi..." : "Gửi bình luận"
                            }
                            disabled={isUploading}
                          />
                        </p>
                      </form>

                      {/* Khung EmojiPicker */}
                      {showEmoji && (
                        <div
                          style={{
                            position: "absolute",
                            bottom: "100px",
                            right: "20px",
                            zIndex: 10,
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <EmojiPicker
                            onEmojiClick={(emojiData) =>
                              setNewCommentContent(
                                (prev) => prev + emojiData.emoji
                              )
                            }
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-center mt-4 border p-3 rounded">
                      Vui lòng <Link to="/login">đăng nhập</Link> để bình luận.
                    </p>
                  )}
                </div>
              </div>

              <div className="col-lg-4 col-md-5 sticky-top">
                <aside className="side-bar">
                  <h5 className="">Bài viết liên quan</h5>
                  {Object.values(dataRelatedBlog).map((blog) => (
                    <div className="widget" key={blog.ContentID}>
                      <h5 className="widget-title">{blog.Title}</h5>
                      <ul>
                        <li>
                          <Link
                            to={`/blog/${blog.ContentID}`}
                            style={{
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            <p>
                              {decodeHTML(
                                blog?.Description?.replace(/<[^>]*>/g, "") || ""
                              ).slice(0, 60)}
                              ...
                            </p>
                          </Link>
                        </li>
                      </ul>
                    </div>
                  ))}
                </aside>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===== Modal chia sẻ ===== */}
      <ShareModal
        show={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        url={currentUrl}
        title={blog.Title}
      />
    </>
  );
};
