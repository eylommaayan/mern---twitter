import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Posts from "../../components/common/Posts";
import ProfileHeaderSkeleton from "../../components/skeletons/ProfileHeaderSkeleton";
import EditProfileModal from "./EditProfileModal";

import { FaArrowRight } from "react-icons/fa6";
import { IoCalendarOutline } from "react-icons/io5";
import { FaLink } from "react-icons/fa";
import { MdEdit } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import { formatMemberSinceDate } from "../../utils/date";

import useFollow from "../../hooks/useFollow";
import useUpdateUserProfile from "../../hooks/useUpdateUserProfile";

import toast from "react-hot-toast";
import ImageCropModal from "../../components/common/ImageCropModal";
import { getAvatar } from "../../utils/avatar";
import { apiFetch } from "../../utils/api";

const ProfilePage = () => {
	const [coverImg, setCoverImg] = useState(null);
	const [profileImg, setProfileImg] = useState(null);
	const [feedType, setFeedType] = useState("posts");
	const [cropData, setCropData] = useState(null); // { image, type, aspect }

	const coverImgRef = useRef(null);
	const profileImgRef = useRef(null);

	const { username } = useParams();

	const { follow, isPending } = useFollow();
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	const {
		data: user,
		isLoading,
		refetch,
		isRefetching,
	} = useQuery({
		queryKey: ["userProfile"],
		queryFn: async () => {
			try {
				const { res, data } = await apiFetch(`/api/users/profile/${username}`);
				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
	});

	const { isUpdatingProfile, updateProfile } = useUpdateUserProfile();

	const isMyProfile = authUser?._id === user?._id;
	const memberSinceDate = formatMemberSinceDate(user?.createdAt);
	const amIFollowing = authUser?.following?.includes(user?._id);

	const handleImgChange = (e, type) => {
		const file = e.target.files[0];
		if (!file) return;

		// בדיקת גודל קובץ מקסימלי (3MB)
		const MAX_SIZE_MB = 3;
		if (file.size > MAX_SIZE_MB * 1024 * 1024) {
			toast.error(`הקובץ כבד מדי! הגודל המרבי המותר הוא ${MAX_SIZE_MB}MB.`);
			e.target.value = null;
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			setCropData({
				image: reader.result,
				type,
				aspect: type === "profileImg" ? 1 : 16 / 9,
			});
		};
		reader.readAsDataURL(file);
		e.target.value = null;
	};

	useEffect(() => {
		refetch();
	}, [username, refetch]);

	return (
		<>
			<div className='flex-[4_4_0] border-e border-base-300 min-h-screen'>
				{/* HEADER */}
				{(isLoading || isRefetching) && <ProfileHeaderSkeleton />}
				{!isLoading && !isRefetching && !user && <p className='text-center text-lg mt-4'>המשתמש לא נמצא</p>}
				<div className='flex flex-col'>
					{!isLoading && !isRefetching && user && (
						<>
							<div className='flex gap-10 px-4 py-2 items-center'>
								<Link to='/'>
									<FaArrowRight className='w-4 h-4' />
								</Link>
								<div className='flex flex-col'>
									<p className='font-bold text-lg'>{user?.fullName}</p>
									<span className='text-sm text-gray-400'>{user.postsCount === 1 ? "פוסט אחד" : `${user.postsCount ?? 0} פוסטים`}</span>
								</div>
							</div>
							{/* COVER IMG */}
							<div className='relative'>
								{coverImg || user?.coverImg ? (
									<img
										src={coverImg || user.coverImg}
										className='h-52 w-full object-cover'
										alt='תמונת נושא'
									/>
								) : (
									<div className='h-52 w-full bg-gradient-to-l from-base-300 to-primary' />
								)}
								{isMyProfile && (
									<button
										type='button'
										aria-label='החלפת תמונת נושא'
										className='absolute top-2 end-2 rounded-full p-2 bg-base-100/75 hover:bg-base-100'
										onClick={() => coverImgRef.current.click()}
									>
										<MdEdit className='w-5 h-5 text-white' />
									</button>
								)}

								<input
									type='file'
									hidden
									accept='image/*'
									ref={coverImgRef}
									onChange={(e) => handleImgChange(e, "coverImg")}
								/>
								<input
									type='file'
									hidden
									accept='image/*'
									ref={profileImgRef}
									onChange={(e) => handleImgChange(e, "profileImg")}
								/>
								{/* USER AVATAR */}
								<div className='avatar absolute -bottom-16 start-4'>
									<div className='w-32 rounded-full ring-4 ring-base-100'>
										<img src={profileImg || getAvatar(user)} alt='תמונת פרופיל' />
									</div>
									{isMyProfile && (
										<button
											type='button'
											aria-label='החלפת תמונת פרופיל'
											className='absolute bottom-1 end-1 p-2 bg-primary rounded-full ring-2 ring-base-100'
											onClick={() => profileImgRef.current.click()}
										>
											<MdEdit className='w-4 h-4 text-white' />
										</button>
									)}
								</div>
							</div>
							<div className='flex justify-end px-4 mt-5'>
								{isMyProfile && <EditProfileModal authUser={authUser} />}
								{!isMyProfile && (
									<button
										className='btn btn-outline rounded-full btn-sm'
										onClick={() => follow(user?._id)}
									>
										{isPending && "טוען..."}
										{!isPending && amIFollowing && "הסרת מעקב"}
										{!isPending && !amIFollowing && "מעקב"}
									</button>
								)}
								{(coverImg || profileImg) && (
									<button
										className='btn btn-primary rounded-full btn-sm text-white px-4 ms-2'
										onClick={async () => {
											await updateProfile({ coverImg, profileImg });
											setProfileImg(null);
											setCoverImg(null);
										}}
									>
										{isUpdatingProfile ? "מעדכן..." : "עדכון"}
									</button>
								)}
							</div>

							<div className='flex flex-col gap-4 mt-14 px-4'>
								<div className='flex flex-col'>
									<span className='font-bold text-lg'>{user?.fullName}</span>
									<span className='text-sm text-gray-400'><bdi>@{user?.username}</bdi></span>
									<span className='text-sm my-1' dir='auto'>{user?.bio}</span>
								</div>

								<div className='flex gap-2 flex-wrap'>
									{user?.link && (
										<div className='flex gap-1 items-center'>
											<FaLink className='w-3 h-3 text-gray-400' />
											<a
												href={user.link.startsWith("http") ? user.link : `https://${user.link}`}
												target='_blank'
												rel='noreferrer'
												className='text-sm text-accent hover:underline'
											>
												<bdi dir='ltr'>{user?.link}</bdi>
											</a>
										</div>
									)}
									<div className='flex gap-2 items-center'>
										<IoCalendarOutline className='w-4 h-4 text-gray-400' />
										<span className='text-sm text-gray-400'>{memberSinceDate}</span>
									</div>
								</div>
								<div className='flex gap-2'>
									<div className='flex gap-1 items-center'>
										<span className='font-bold text-xs'>{user?.following.length}</span>
										<span className='text-gray-400 text-xs'>במעקב</span>
									</div>
									<div className='flex gap-1 items-center'>
										<span className='font-bold text-xs'>{user?.followers.length}</span>
										<span className='text-gray-400 text-xs'>עוקבים</span>
									</div>
								</div>
							</div>
							<div className='flex w-full border-b border-base-300 mt-4'>
								<div
									className='flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 relative cursor-pointer'
									onClick={() => setFeedType("posts")}
								>
									פוסטים
									{feedType === "posts" && (
										<div className='absolute bottom-0 w-10 h-1 rounded-full bg-primary' />
									)}
								</div>
								<div
									className='flex justify-center flex-1 p-3 text-gray-400 hover:bg-secondary transition duration-300 relative cursor-pointer'
									onClick={() => setFeedType("likes")}
								>
									לייקים
									{feedType === "likes" && (
										<div className='absolute bottom-0 w-10 h-1 rounded-full bg-primary' />
									)}
								</div>
							</div>
						</>
					)}

					<Posts feedType={feedType} username={username} userId={user?._id} />
				</div>
			</div>

			{/* חלון החיתוך - ממוקם בתוך ה-Fragment של הקומפוננטה */}
			{cropData && (
				<ImageCropModal
					image={cropData.image}
					aspect={cropData.aspect}
					onCropComplete={(croppedBase64) => {
						if (cropData.type === "profileImg") setProfileImg(croppedBase64);
						if (cropData.type === "coverImg") setCoverImg(croppedBase64);
						setCropData(null);
					}}
					onClose={() => setCropData(null)}
				/>
			)}
		</>
	);
};

export default ProfilePage;