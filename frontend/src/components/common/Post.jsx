import { FaRegComment } from "react-icons/fa";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { FaTrash } from "react-icons/fa";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import LoadingSpinner from "./LoadingSpinner";
import { formatPostDate } from "../../utils/date";
import { getAvatar } from "../../utils/avatar";
import { apiFetch } from "../../utils/api";

const Post = ({ post }) => {
	const [comment, setComment] = useState("");
	const [justLiked, setJustLiked] = useState(false);
	const deleteDialogRef = useRef(null);
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();
	const postOwner = post.user;
	const isLiked = post.likes.includes(authUser?._id);

	const isMyPost = authUser?._id === post.user._id;

	const formattedDate = formatPostDate(post.createdAt);

	const { mutate: deletePost, isPending: isDeleting } = useMutation({
		mutationFn: async () => {
			try {
				const { res, data } = await apiFetch(`/api/posts/${post._id}`, {
					method: "DELETE",
				});

				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("הפוסט נמחק בהצלחה");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			queryClient.invalidateQueries({ queryKey: ["userProfile"] });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const { mutate: likePost, isPending: isLiking } = useMutation({
		mutationFn: async () => {
			try {
				const { res, data } = await apiFetch(`/api/posts/like/${post._id}`, {
					method: "POST",
				});

				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
		onSuccess: (updatedLikes) => {
			setJustLiked(updatedLikes.includes(authUser?._id));
			queryClient.setQueryData(["posts"], (oldData) => {
				return oldData.map((p) => {
					if (p._id === post._id) {
						return { ...p, likes: updatedLikes };
					}
					return p;
				});
			});
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const { mutate: commentPost, isPending: isCommenting } = useMutation({
		mutationFn: async () => {
			try {
				const { res, data } = await apiFetch(`/api/posts/comment/${post._id}`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ text: comment }),
				});

				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("התגובה פורסמה בהצלחה");
			setComment("");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const handleDeletePost = () => {
		deleteDialogRef.current.close();
		deletePost();
	};

	const handlePostComment = (e) => {
		e.preventDefault();
		if (isCommenting) return;
		commentPost();
	};

	const handleLikePost = () => {
		if (isLiking) return;
		likePost();
	};

	return (
		<>
			<div className='flex gap-2 items-start p-4 border-b border-base-300'>
				<div className='avatar'>
					<Link to={`/profile/${postOwner.username}`} className='w-8 rounded-full overflow-hidden'>
						<img src={getAvatar(postOwner)} alt={postOwner.fullName} />
					</Link>
				</div>
				<div className='flex flex-col flex-1'>
					<div className='flex gap-2 items-center'>
						<Link to={`/profile/${postOwner.username}`} className='font-bold'>
							{postOwner.fullName}
						</Link>
						<span className='text-gray-400 flex gap-1 text-sm'>
							<Link to={`/profile/${postOwner.username}`}>
								<bdi>@{postOwner.username}</bdi>
							</Link>
							<span>·</span>
							<span>{formattedDate}</span>
						</span>
						{isMyPost && (
							<span className='flex justify-end flex-1'>
								{!isDeleting && (
									<button
										type='button'
										className='p-1 text-gray-400 hover:text-red-500'
										aria-label='מחיקת הפוסט'
										onClick={() => deleteDialogRef.current.showModal()}
									>
										<FaTrash />
									</button>
								)}

								{isDeleting && <LoadingSpinner size='sm' />}
							</span>
						)}
					</div>
					<div className='flex flex-col gap-3 overflow-hidden'>
						<span dir='auto'>{post.text}</span>
						{post.img && (
							<img
								src={post.img}
								className='h-80 object-contain rounded-lg border border-base-300'
								alt=''
							/>
						)}
					</div>
					<div className='mt-3'>
						<div className='flex gap-10 items-center'>
							<button
								type='button'
								aria-label={`תגובות: ${post.comments.length}`}
								className='flex gap-1 items-center group'
								onClick={() => document.getElementById("comments_modal" + post._id).showModal()}
							>
								<FaRegComment className='w-4 h-4 text-gray-400 group-hover:text-accent' />
								<span className='text-sm text-gray-400 group-hover:text-accent'>
									{post.comments.length}
								</span>
							</button>

							<dialog id={`comments_modal${post._id}`} className='modal border-none outline-none'>
								<div className='modal-box bg-base-200 rounded-xl border border-base-300'>
									<h3 className='font-bold text-lg mb-4'>תגובות</h3>
									<div className='flex flex-col gap-3 max-h-60 overflow-auto'>
										{post.comments.length === 0 && (
											<p className='text-sm text-gray-400'>
												אין עדיין תגובות 🤔 היו הראשונים להגיב 😉
											</p>
										)}
										{post.comments.map((c) => (
											<div key={c._id} className='flex gap-2 items-start'>
												<div className='avatar'>
													<div className='w-8 rounded-full'>
														<img src={getAvatar(c.user)} alt={c.user.fullName} />
													</div>
												</div>
												<div className='flex flex-col'>
													<div className='flex items-center gap-1'>
														<span className='font-bold'>{c.user.fullName}</span>
														<span className='text-gray-400 text-sm'>
															<bdi>@{c.user.username}</bdi>
														</span>
													</div>
													<div className='text-sm' dir='auto'>{c.text}</div>
												</div>
											</div>
										))}
									</div>
									<form
										className='flex gap-2 items-center mt-4 border-t border-base-300 pt-2'
										onSubmit={handlePostComment}
									>
										<textarea
											className='textarea w-full p-1 rounded text-md resize-none border bg-base-100 focus:outline-none border-base-300'
											placeholder='הוספת תגובה...'
											value={comment}
											onChange={(e) => setComment(e.target.value)}
										/>
										<button className='btn btn-primary rounded-full btn-sm text-white px-4'>
											{isCommenting ? <LoadingSpinner size='md' /> : "פרסום"}
										</button>
									</form>
								</div>
								<form method='dialog' className='modal-backdrop'>
									<button className='outline-none'>סגירה</button>
								</form>
							</dialog>
							<button
								type='button'
								aria-label={`לייקים: ${post.likes.length}`}
								aria-pressed={isLiked}
								className={`flex gap-1 items-center text-sm hover:text-pink-500 ${
									isLiked ? "text-pink-500" : "text-gray-400"
								}`}
								onClick={handleLikePost}
							>
								{isLiked ? (
									<FaHeart className={`w-4 h-4 ${justLiked ? "like-pop" : ""}`} />
								) : (
									<FaRegHeart className='w-4 h-4' />
								)}
								{post.likes.length}
							</button>
						</div>
					</div>
				</div>
			</div>
			{isMyPost && (
				<dialog ref={deleteDialogRef} className='modal' aria-label='מחיקת פוסט'>
					<div className='modal-box max-w-sm bg-base-200 rounded-xl border border-base-300'>
						<h3 className='font-bold text-lg'>למחוק את הפוסט?</h3>
						<p className='py-3 text-gray-300'>אי אפשר לשחזר פוסט שנמחק.</p>
						<div className='flex justify-end gap-2'>
							<form method='dialog'>
								<button className='btn btn-ghost btn-sm rounded-full'>ביטול</button>
							</form>
							<button
								type='button'
								className='btn btn-sm rounded-full border-none bg-red-600 hover:bg-red-700 text-white'
								onClick={handleDeletePost}
							>
								מחיקה
							</button>
						</div>
					</div>
					<form method='dialog' className='modal-backdrop'>
						<button className='outline-none'>סגירה</button>
					</form>
				</dialog>
			)}
		</>
	);
};

export default Post;