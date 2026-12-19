export const formatPostDate = (createdAt) => {
	const currentDate = new Date();
	const createdAtDate = new Date(createdAt);

	const timeDifferenceInSeconds = Math.floor((currentDate - createdAtDate) / 1000);
	const timeDifferenceInMinutes = Math.floor(timeDifferenceInSeconds / 60);
	const timeDifferenceInHours = Math.floor(timeDifferenceInMinutes / 60);
	const timeDifferenceInDays = Math.floor(timeDifferenceInHours / 24);

	if (timeDifferenceInDays > 1) {
		return createdAtDate.toLocaleDateString("he-IL", { month: "short", day: "numeric" });
	} else if (timeDifferenceInDays === 1) {
		return "אתמול";
	} else if (timeDifferenceInHours >= 1) {
		return `לפני ${timeDifferenceInHours} שע׳`;
	} else if (timeDifferenceInMinutes >= 1) {
		return `לפני ${timeDifferenceInMinutes} דק׳`;
	} else {
		return "עכשיו";
	}
};

export const formatMemberSinceDate = (createdAt) => {
	const date = new Date(createdAt);
	const months = [
		"ינואר",
		"פברואר",
		"מרץ",
		"אפריל",
		"מאי",
		"יוני",
		"יולי",
		"אוגוסט",
		"ספטמבר",
		"אוקטובר",
		"נובמבר",
		"דצמבר",
	];
	const month = months[date.getMonth()];
	const year = date.getFullYear();
	return `הצטרפות: ${month} ${year}`;
};
