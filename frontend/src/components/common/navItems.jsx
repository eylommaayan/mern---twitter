import { MdHomeFilled } from "react-icons/md";
import { IoNotifications } from "react-icons/io5";
import { FaUser } from "react-icons/fa";

export const getNavItems = (username) => [
	{ to: "/", label: "בית", icon: <MdHomeFilled className="w-7 h-7" /> },
	{ to: "/notifications", label: "התראות", icon: <IoNotifications className="w-6 h-6" /> },
	{ to: `/profile/${username}`, label: "פרופיל", icon: <FaUser className="w-5 h-5" /> },
];
