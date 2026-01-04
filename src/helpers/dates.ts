import { fixedPLHolidaysDates } from "./constants";

const getNovFirst = (year: number = new Date().getFullYear()): Date => new Date(year, 10, 1);

const getFirstThursday = (year: number = new Date().getFullYear()): Date => {
	const novFirst = getNovFirst(year);
	const dayOfWeek = novFirst.getDay();
	const daysToAdd = dayOfWeek <= 4 ? 4 - dayOfWeek : 11 - dayOfWeek;
	return new Date(novFirst.getFullYear(), novFirst.getMonth(), novFirst.getDate() + daysToAdd);
};

export const thanksgiving = (year: number = new Date().getFullYear()): Date => {
	const firstThursday = getFirstThursday(year);
	return new Date(firstThursday.getFullYear(), firstThursday.getMonth(), firstThursday.getDate() + 21);
};

export const blackFriday = (year: number = new Date().getFullYear()): Date => {
	const thanksgivingDate = thanksgiving(year);
	return new Date(thanksgivingDate.getFullYear(), thanksgivingDate.getMonth(), thanksgivingDate.getDate() + 1);
};

export const isPolishHoliday = (date: Date): boolean => {
	const currentDate = `${date.getMonth() + 1}-${date.getDate()}`;
	return fixedPLHolidaysDates.has(currentDate);
};
