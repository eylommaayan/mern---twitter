// Wraps fetch so that network failures and empty / non-JSON responses
// surface as Hebrew messages instead of raw browser errors.
export const apiFetch = async (url, options) => {
	let res;
	try {
		res = await fetch(url, options);
	} catch {
		throw new Error("אין חיבור לשרת. בדקו את החיבור לאינטרנט ונסו שוב");
	}

	let data;
	try {
		data = await res.json();
	} catch {
		throw new Error("השרת אינו זמין כרגע, נסו שוב בעוד רגע");
	}

	return { res, data };
};
