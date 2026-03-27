import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface RoomAssignment {
    studentId: Principal;
    studentName: string;
    roomId: string;
}
export interface HygieneRating {
    washroomHygiene: bigint;
    comment: string;
    roomCleanliness: bigint;
    timestamp: bigint;
    roomId: string;
}
export interface FoodAttendance {
    studentId: Principal;
    date: string;
    meal: string;
    timestamp: bigint;
    attending: boolean;
}
export interface backendInterface {
    assignRoom(studentId: Principal, roomId: string, studentName: string): Promise<void>;
    getAllRatings(): Promise<Array<HygieneRating>>;
    getAllRoomAssignments(): Promise<Array<RoomAssignment>>;
    getFoodAttendanceByDate(date: string): Promise<Array<FoodAttendance>>;
    getMealAttendanceByDate(date: string, meal: string): Promise<Array<FoodAttendance>>;
    getMyFoodAttendance(): Promise<Array<FoodAttendance>>;
    getMyRatings(): Promise<Array<HygieneRating>>;
    getMyRoomAssignments(): Promise<Array<RoomAssignment>>;
    getRatingsByRoom(roomId: string): Promise<Array<HygieneRating>>;
    recordMealAttendance(date: string, meal: string, attending: boolean): Promise<void>;
    submitHygieneRating(roomId: string, roomCleanliness: bigint, washroomHygiene: bigint, comment: string): Promise<void>;
}
