"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format, startOfDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { useBranches } from "@/hooks/use-branches";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type BookingSearchFilterValues = {
  checkIn?: Date;
  checkOut?: Date;
  guests?: string;
  roomType?: string;
  branchId?: string;
};

type BookingSearchFormProps = {
  defaultValues?: BookingSearchFilterValues;
  onFilterChange?: (filters: BookingSearchFilterValues) => void;
};

export function BookingSearchForm({
  defaultValues,
  onFilterChange,
}: BookingSearchFormProps) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    defaultValues?.checkIn
  );
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    defaultValues?.checkOut
  );
  const [guests, setGuests] = useState(defaultValues?.guests ?? "any");
  const [roomType, setRoomType] = useState(defaultValues?.roomType ?? "any");
  const [branchId, setBranchId] = useState(defaultValues?.branchId || "all");
  const { data: branches, isLoading: loadingBranches } = useBranches();

  const defaultCheckInTime = defaultValues?.checkIn?.getTime();
  const defaultCheckOutTime = defaultValues?.checkOut?.getTime();

  useEffect(() => {
    setCheckIn(defaultValues?.checkIn);
    setCheckOut(defaultValues?.checkOut);
    setGuests(defaultValues?.guests ?? "any");
    setRoomType(defaultValues?.roomType ?? "any");
    setBranchId(defaultValues?.branchId || "all");
  }, [
    defaultCheckInTime,
    defaultCheckOutTime,
    defaultValues?.guests,
    defaultValues?.roomType,
    defaultValues?.branchId,
  ]);

  const emitChange = (next: BookingSearchFilterValues) => {
    onFilterChange?.({
      checkIn: next.checkIn,
      checkOut: next.checkOut,
      guests: next.guests && next.guests !== "any" ? next.guests : undefined,
      roomType:
        next.roomType && next.roomType !== "any" ? next.roomType : undefined,
      branchId:
        next.branchId && next.branchId !== "all" ? next.branchId : undefined,
    });
  };

  const handleRoomTypeChange = (value: string) => {
    setRoomType(value);
    emitChange({ checkIn, checkOut, guests, roomType: value, branchId });
  };

  const handleGuestsChange = (value: string) => {
    setGuests(value);
    emitChange({ checkIn, checkOut, guests: value, roomType, branchId });
  };

  const handleBranchChange = (value: string) => {
    setBranchId(value);
    emitChange({ checkIn, checkOut, guests, roomType, branchId: value });
  };

  const handleCheckInSelect = (date: Date | undefined) => {
    const nextCheckOut =
      date && checkOut && checkOut <= date ? undefined : checkOut;
    setCheckIn(date);
    setCheckOut(nextCheckOut);
    emitChange({
      checkIn: date,
      checkOut: nextCheckOut,
      guests,
      roomType,
      branchId,
    });
  };

  const handleCheckOutSelect = (date: Date | undefined) => {
    setCheckOut(date);
    emitChange({ checkIn, checkOut: date, guests, roomType, branchId });
  };

  const handleSearch = () => {
    if (checkIn && checkOut && checkOut <= checkIn) {
      toast.error("Check-out date must be after check-in date.");
      return;
    }

    const searchParams = new URLSearchParams();
    if (checkIn) {
      searchParams.set("checkIn", format(checkIn, "yyyy-MM-dd"));
    }
    if (checkOut) {
      searchParams.set("checkOut", format(checkOut, "yyyy-MM-dd"));
    }
    if (guests && guests !== "any") {
      searchParams.set("guests", guests);
    }
    if (branchId && branchId !== "all") {
      searchParams.set("branchId", branchId);
    }
    if (roomType && roomType !== "any") {
      searchParams.set("roomType", roomType);
    }

    const qs = searchParams.toString();
    router.push(qs ? `/booking?${qs}` : "/booking");
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
      {/* Room Type */}
      <div className="space-y-2 md:col-span-1">
        <label className="text-sm font-medium text-white">Room Type</label>
        <Select value={roomType} onValueChange={handleRoomTypeChange}>
          <SelectTrigger className="bg-[#1e1e1e] border-[#333] text-white">
            <SelectValue placeholder="Any" />
          </SelectTrigger>
          <SelectContent className="bg-[#1e1e1e] border-[#333] text-white">
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="deluxe">Deluxe</SelectItem>
            <SelectItem value="suite">Suite</SelectItem>
            <SelectItem value="executive">Executive</SelectItem>
            <SelectItem value="family">Family</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Check-in */}
      <div className="space-y-2 md:col-span-1">
        <label className="text-sm font-medium text-white">Check-in</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal bg-[#1e1e1e] border-[#333] text-white hover:bg-[#2a2a2a] hover:text-white",
                !checkIn && "text-gray-400"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">
                {checkIn ? format(checkIn, "PPP") : "Select date"}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-[#1e1e1e] border-[#333]">
            <Calendar
              mode="single"
              selected={checkIn}
              onSelect={handleCheckInSelect}
              initialFocus
              disabled={(date) => date < startOfDay(new Date())}
              className="bg-[#1e1e1e] text-white"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Check-out */}
      <div className="space-y-2 md:col-span-1">
        <label className="text-sm font-medium text-white">Check-out</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal bg-[#1e1e1e] border-[#333] text-white hover:bg-[#2a2a2a] hover:text-white",
                !checkOut && "text-gray-400"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">
                {checkOut ? format(checkOut, "PPP") : "Select date"}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-[#1e1e1e] border-[#333]">
            <Calendar
              mode="single"
              selected={checkOut}
              onSelect={handleCheckOutSelect}
              initialFocus
              disabled={(date) =>
                date < startOfDay(new Date()) || (!!checkIn && date <= checkIn)
              }
              className="bg-[#1e1e1e] text-white"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Guests */}
      <div className="space-y-2 md:col-span-1">
        <label className="text-sm font-medium text-white">Guests</label>
        <Select value={guests} onValueChange={handleGuestsChange}>
          <SelectTrigger className="bg-[#1e1e1e] border-[#333] text-white">
            <SelectValue placeholder="Any Guests" />
          </SelectTrigger>
          <SelectContent className="bg-[#1e1e1e] border-[#333] text-white">
            <SelectItem value="any">Any</SelectItem>
            {[1, 2, 3, 4, 5, 6].map((g) => (
              <SelectItem key={g} value={String(g)}>
                {g} Guest{g > 1 ? "s" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Branch Selection */}
      <div className="space-y-2 md:col-span-1">
        <label className="text-sm font-medium text-white">Branch</label>
        <Select
          value={branchId}
          onValueChange={handleBranchChange}
          disabled={loadingBranches}
        >
          <SelectTrigger className="bg-[#1e1e1e] border-[#333] text-white">
            <SelectValue placeholder="All Branches" />
          </SelectTrigger>
          <SelectContent className="bg-[#1e1e1e] border-[#333] text-white">
            <SelectItem value="all">All Branches</SelectItem>
            {branches?.map((branch) => (
              <SelectItem key={branch.id} value={branch.id}>
                {branch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Submit Button */}
      <div className="flex items-end md:col-span-1">
        <Button
          type="button"
          className="w-full bg-primary hover:bg-primary/90 text-white"
          onClick={handleSearch}
        >
          Search
        </Button>
      </div>
    </div>
  );
}
