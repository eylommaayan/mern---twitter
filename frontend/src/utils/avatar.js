const AVATARS = [
	"/avatars/boy1.png",
	"/avatars/girl1.png",
	"/avatars/boy2.png",
	"/avatars/girl2.png",
	"/avatars/boy3.png",
	"/avatars/girl3.png",
];

// The default avatar is derived from the user id, so a user looks the same on every screen.
export const getAvatar = (user) => {
	if (user?.profileImg) return user.profileImg;
	if (!user?._id) return AVATARS[0];
	return AVATARS[user._id.charCodeAt(user._id.length - 1) % AVATARS.length];
};
