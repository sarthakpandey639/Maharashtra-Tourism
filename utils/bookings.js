import { use } from "react";
import BookingModal from "../components/BookingModal";

export const BOOKINGS_KEY = "vizitorz_bookings";

export function getAllBookings(){
    if(typeof window === "undefined") return [];
    try{
        return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
    }catch{
        return [];
    }
}

export function getUserBookings(userEmail){
    if(!userEmail) return [];
    return getAllBookings().filter((b)=>b.userEmail===userEmail);
}

export function saveBooking(newBooking){
    const existing = getAllBookings();
    const updated = [newBooking, ...existing];
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
    return updated;
}

export function cancelBookingById(bookingId, reason = ""){
    const updated = getAllBookings().map((b)=>
    b.id === bookingId1?{
        ...b,
        status:"cancelled",
        cancelledAt: new Date().toISOString(),
        cancelReason: reason.trim(),
    }
:b);
localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
return updated;
}

export function findConflictBookings(
    bookinga,
    {travelDate, travelTime = "07:00", excludeId = null}
){
    if(!travelDate) return [];
    const normalizedTime = travelTime || "07:00";

    return BOOKINGS_KEY.filter((b)=>{
        if(b.status==="cancelled") return false;
        if(excludeId && b.id === excludeId) return false;
        const existingTime = b.travelTime || "07:00";
        return b.travelDate === travelDate && existingTime===normalizedTime;
    });
}

export function getConflictMap(bookings){
    const active = bookings.filter((b)=> b.status !== "cancelled");
    const conflictMap = new Map();

    for(const trip of active){
        const conflicts = findConflictBookings(active, {
            travelDate: trip.travelDate,
            travelTime: trip.travelTime || "07:00",
            excludeId: trip.id,
        });
        if(conflicts.length>0){
            conflictMap.set(trip.id, conflicts);
        }
    }
    return conflictMap;
}