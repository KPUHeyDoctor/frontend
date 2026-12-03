import { RESERVATION_TIME_GROUPS } from '../config/constants';

/**
 * Reservation domain model encapsulating time-slot validation,
 * Korean date formatting, and storage serialization.
 */
export class Reservation {
  constructor({
    id,
    doctorName = '',
    selectedTime = '',
    currentDate = Reservation.formatToday(),
    historyBoolean = true,
    username = '',
  }) {
    this.id = id || `${username}_${doctorName}_${currentDate}_${selectedTime}`;
    this.doctorName = doctorName;
    this.selectedTime = selectedTime;
    this.currentDate = currentDate;
    this.historyBoolean = Boolean(historyBoolean);
    this.username = username;
  }

  toRecord() {
    return {
      id: this.id,
      doctorName: this.doctorName,
      selectedTime: this.selectedTime,
      currentDate: this.currentDate,
      historyBoolean: this.historyBoolean,
      username: this.username,
    };
  }

  buildConfirmationMessage() {
    return `${this.username}님! \n'${this.currentDate} ${this.selectedTime} ${this.doctorName}의사' 예약이 완료되었습니다.`;
  }

  static formatToday(date = new Date()) {
    return date
      .toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        weekday: 'long',
      })
      .replace(/\//g, '.');
  }

  static isBookableTime(time) {
    return RESERVATION_TIME_GROUPS.some(
      (group) => group.bookable && group.slots.includes(time)
    );
  }

  static fromRecord(record) {
    if (!record || typeof record !== 'object') {
      return null;
    }
    return new Reservation(record);
  }
}
