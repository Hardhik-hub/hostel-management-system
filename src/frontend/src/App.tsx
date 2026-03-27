import type { FoodAttendance } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BedDouble,
  Building2,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type Role = "student" | "warden";
type AppView = "login" | "student" | "warden";

// ─── Star Rating Component ────────────────────────────────────────────────────
function StarRating({
  value,
  onChange,
  readOnly = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(0)}
          className="transition-transform hover:scale-110 disabled:cursor-default"
        >
          <Star
            className="h-6 w-6"
            style={{
              fill:
                n <= (hover || value) ? "oklch(var(--star))" : "transparent",
              stroke:
                n <= (hover || value)
                  ? "oklch(var(--star))"
                  : "oklch(var(--muted-foreground))",
            }}
          />
        </button>
      ))}
    </div>
  );
}

// ─── Student: My Room ─────────────────────────────────────────────────────────
function MyRoomTab() {
  const { actor, isFetching } = useActor();
  const { data, isLoading } = useQuery({
    queryKey: ["myRoomAssignments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyRoomAssignments();
    },
    enabled: !!actor && !isFetching,
  });

  if (isLoading)
    return (
      <div
        className="flex items-center justify-center py-16"
        data-ocid="room.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-semibold text-primary">
        My Room Assignment
      </h2>
      {!data || data.length === 0 ? (
        <Card data-ocid="room.empty_state">
          <CardContent className="py-12 text-center text-muted-foreground">
            <BedDouble className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No room assigned yet. Contact your warden.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((r) => (
            <Card
              key={r.roomId}
              className="shadow-card"
              data-ocid={`room.item.${1}`}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-accent">
                  <BedDouble className="h-5 w-5" />
                  Room {r.roomId}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Student:{" "}
                  <span className="font-medium text-foreground">
                    {r.studentName}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground mt-1 break-all">
                  ID: {r.studentId.toString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Student: Rate Hygiene ────────────────────────────────────────────────────
function RateHygieneTab() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();
  const [roomId, setRoomId] = useState("");
  const [cleanliness, setCleanliness] = useState(0);
  const [washroom, setWashroom] = useState(0);
  const [comment, setComment] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.submitHygieneRating(
        roomId,
        BigInt(cleanliness),
        BigInt(washroom),
        comment,
      );
    },
    onSuccess: () => {
      toast.success("Rating submitted successfully!");
      queryClient.invalidateQueries({ queryKey: ["myRatings"] });
      queryClient.invalidateQueries({ queryKey: ["allRatings"] });
      setRoomId("");
      setCleanliness(0);
      setWashroom(0);
      setComment("");
    },
    onError: () => toast.error("Failed to submit rating"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId || cleanliness === 0 || washroom === 0) {
      toast.error("Please fill in all required fields");
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="space-y-4 max-w-lg">
      <h2 className="font-display text-xl font-semibold text-primary">
        Rate Hygiene
      </h2>
      <Card className="shadow-card">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="rate-room-id">Room ID</Label>
              <Input
                id="rate-room-id"
                placeholder="e.g. A-101"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                data-ocid="hygiene.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Room Cleanliness</Label>
              <StarRating value={cleanliness} onChange={setCleanliness} />
              <p className="text-xs text-muted-foreground">
                {cleanliness > 0 ? `${cleanliness}/5 stars` : "Select a rating"}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label>Washroom Hygiene</Label>
              <StarRating value={washroom} onChange={setWashroom} />
              <p className="text-xs text-muted-foreground">
                {washroom > 0 ? `${washroom}/5 stars` : "Select a rating"}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rate-comment">Comment (optional)</Label>
              <Textarea
                id="rate-comment"
                placeholder="Any additional feedback..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                data-ocid="hygiene.textarea"
              />
            </div>

            <Button
              type="submit"
              disabled={mutation.isPending || isFetching}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              data-ocid="hygiene.submit_button"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  Submitting...
                </>
              ) : (
                "Submit Rating"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Student: My Ratings ─────────────────────────────────────────────────────
function MyRatingsTab() {
  const { actor, isFetching } = useActor();
  const { data, isLoading } = useQuery({
    queryKey: ["myRatings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyRatings();
    },
    enabled: !!actor && !isFetching,
  });

  if (isLoading)
    return (
      <div
        className="flex items-center justify-center py-16"
        data-ocid="myratings.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-semibold text-primary">
        My Submitted Ratings
      </h2>
      {!data || data.length === 0 ? (
        <Card data-ocid="myratings.empty_state">
          <CardContent className="py-12 text-center text-muted-foreground">
            <Star className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No ratings submitted yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {data.map((r, idx) => (
            <Card
              key={`${r.roomId}-${r.timestamp}`}
              className="shadow-card"
              data-ocid={`myratings.item.${idx + 1}`}
            >
              <CardContent className="pt-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-primary">
                      Room {r.roomId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(
                        Number(r.timestamp) / 1_000_000,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <span className="text-xs text-muted-foreground">
                        Clean:
                      </span>
                      <StarRating value={Number(r.roomCleanliness)} readOnly />
                    </div>
                    <div className="flex items-center gap-1 justify-end mt-1">
                      <span className="text-xs text-muted-foreground">
                        Wash:
                      </span>
                      <StarRating value={Number(r.washroomHygiene)} readOnly />
                    </div>
                  </div>
                </div>
                {r.comment && (
                  <p className="mt-3 text-sm text-muted-foreground border-t pt-3">
                    {r.comment}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Student: Food Attendance ─────────────────────────────────────────────────
function FoodAttendanceTab() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [meal, setMeal] = useState("breakfast");
  const [attending, setAttending] = useState(true);

  const { data: history, isLoading: histLoading } = useQuery({
    queryKey: ["myFoodAttendance"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyFoodAttendance();
    },
    enabled: !!actor && !isFetching,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.recordMealAttendance(date, meal, attending);
    },
    onSuccess: () => {
      toast.success("Attendance recorded!");
      queryClient.invalidateQueries({ queryKey: ["myFoodAttendance"] });
    },
    onError: () => toast.error("Failed to record attendance"),
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-semibold text-primary">
        Food Attendance
      </h2>

      <Card className="shadow-card max-w-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Mark Attendance</CardTitle>
          <CardDescription>
            Let the warden know if you'll be eating
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="food-date">Date</Label>
              <Input
                id="food-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                data-ocid="food.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Meal</Label>
              <Select value={meal} onValueChange={setMeal}>
                <SelectTrigger data-ocid="food.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Will you attend?</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setAttending(true)}
                data-ocid="food.toggle"
                className={`flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition-colors ${
                  attending
                    ? "bg-accent text-accent-foreground border-accent"
                    : "bg-card border-border text-muted-foreground hover:border-accent/50"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" /> Yes
              </button>
              <button
                type="button"
                onClick={() => setAttending(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition-colors ${
                  !attending
                    ? "bg-destructive text-destructive-foreground border-destructive"
                    : "bg-card border-border text-muted-foreground hover:border-destructive/50"
                }`}
              >
                <XCircle className="h-4 w-4" /> No
              </button>
            </div>
          </div>

          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || isFetching}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            data-ocid="food.submit_button"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Recording...
              </>
            ) : (
              "Record Attendance"
            )}
          </Button>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-display text-lg font-semibold text-primary mb-3">
          My History
        </h3>
        {histLoading ? (
          <div
            className="flex items-center justify-center py-8"
            data-ocid="food.loading_state"
          >
            <Loader2 className="h-6 w-6 animate-spin text-accent" />
          </div>
        ) : !history || history.length === 0 ? (
          <Card data-ocid="food.empty_state">
            <CardContent className="py-10 text-center text-muted-foreground">
              <UtensilsCrossed className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>No attendance records yet.</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Meal</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((a, idx) => (
                  <TableRow
                    key={`${a.date}-${a.meal}`}
                    data-ocid={`food.item.${idx + 1}`}
                  >
                    <TableCell>{a.date}</TableCell>
                    <TableCell className="capitalize">{a.meal}</TableCell>
                    <TableCell>
                      {a.attending ? (
                        <Badge className="bg-accent/15 text-accent border-accent/30">
                          Attending
                        </Badge>
                      ) : (
                        <Badge
                          variant="destructive"
                          className="bg-destructive/15 text-destructive border-destructive/30"
                        >
                          Absent
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Warden: Dashboard ────────────────────────────────────────────────────────
function WardenDashboard() {
  const { actor, isFetching } = useActor();
  const { data, isLoading } = useQuery({
    queryKey: ["allRatings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRatings();
    },
    enabled: !!actor && !isFetching,
  });

  const stats = (() => {
    if (!data || data.length === 0)
      return { count: 0, avgClean: 0, avgWash: 0 };
    const count = data.length;
    const avgClean =
      data.reduce((s, r) => s + Number(r.roomCleanliness), 0) / count;
    const avgWash =
      data.reduce((s, r) => s + Number(r.washroomHygiene), 0) / count;
    return { count, avgClean, avgWash };
  })();

  if (isLoading)
    return (
      <div
        className="flex items-center justify-center py-16"
        data-ocid="dashboard.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-semibold text-primary">
        Hygiene Dashboard
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Ratings",
            value: stats.count,
            icon: ClipboardList,
            color: "text-primary",
          },
          {
            label: "Avg Room Cleanliness",
            value: stats.count > 0 ? `${stats.avgClean.toFixed(1)} / 5` : "—",
            icon: Star,
            color: "text-star",
          },
          {
            label: "Avg Washroom Hygiene",
            value: stats.count > 0 ? `${stats.avgWash.toFixed(1)} / 5` : "—",
            icon: ShieldCheck,
            color: "text-accent",
          },
        ].map((s) => (
          <Card
            key={s.label}
            className="shadow-card"
            data-ocid="dashboard.card"
          >
            <CardContent className="pt-5">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-secondary ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-display font-bold text-primary">
                    {s.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Ratings</CardTitle>
        </CardHeader>
        <CardContent>
          {!data || data.length === 0 ? (
            <p
              className="text-center text-muted-foreground py-6"
              data-ocid="dashboard.empty_state"
            >
              No ratings yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room</TableHead>
                  <TableHead>Cleanliness</TableHead>
                  <TableHead>Washroom</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.slice(0, 10).map((r, idx) => (
                  <TableRow
                    key={`${r.roomId}-${r.timestamp}`}
                    data-ocid={`dashboard.item.${idx + 1}`}
                  >
                    <TableCell className="font-medium">{r.roomId}</TableCell>
                    <TableCell>
                      <StarRating value={Number(r.roomCleanliness)} readOnly />
                    </TableCell>
                    <TableCell>
                      <StarRating value={Number(r.washroomHygiene)} readOnly />
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-muted-foreground">
                      {r.comment || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(
                        Number(r.timestamp) / 1_000_000,
                      ).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Warden: Hygiene Reports ──────────────────────────────────────────────────
function HygieneReports() {
  const { actor, isFetching } = useActor();
  const [filterRoom, setFilterRoom] = useState("");
  const [searchRoom, setSearchRoom] = useState("");

  const { data: allRatings, isLoading: allLoading } = useQuery({
    queryKey: ["allRatings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRatings();
    },
    enabled: !!actor && !isFetching,
  });

  const { data: roomRatings, isLoading: roomLoading } = useQuery({
    queryKey: ["roomRatings", searchRoom],
    queryFn: async () => {
      if (!actor || !searchRoom) return [];
      return actor.getRatingsByRoom(searchRoom);
    },
    enabled: !!actor && !isFetching && !!searchRoom,
  });

  const displayData = searchRoom ? roomRatings : allRatings;
  const isLoading = searchRoom ? roomLoading : allLoading;

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-semibold text-primary">
        Hygiene Reports
      </h2>
      <div className="flex gap-2 max-w-sm">
        <Input
          placeholder="Filter by Room ID..."
          value={filterRoom}
          onChange={(e) => setFilterRoom(e.target.value)}
          data-ocid="reports.search_input"
        />
        <Button
          onClick={() => setSearchRoom(filterRoom)}
          className="bg-accent hover:bg-accent/90 text-accent-foreground"
          data-ocid="reports.button"
        >
          Filter
        </Button>
        {searchRoom && (
          <Button
            variant="outline"
            onClick={() => {
              setSearchRoom("");
              setFilterRoom("");
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-10"
          data-ocid="reports.loading_state"
        >
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : !displayData || displayData.length === 0 ? (
        <Card data-ocid="reports.empty_state">
          <CardContent className="py-12 text-center text-muted-foreground">
            <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>
              No ratings found{searchRoom ? ` for room ${searchRoom}` : ""}.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead>
                <TableHead>Cleanliness</TableHead>
                <TableHead>Washroom</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayData.map((r, idx) => (
                <TableRow
                  key={`${r.roomId}-${r.timestamp}`}
                  data-ocid={`reports.item.${idx + 1}`}
                >
                  <TableCell className="font-medium">{r.roomId}</TableCell>
                  <TableCell>
                    <StarRating value={Number(r.roomCleanliness)} readOnly />
                  </TableCell>
                  <TableCell>
                    <StarRating value={Number(r.washroomHygiene)} readOnly />
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-muted-foreground">
                    {r.comment || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(
                      Number(r.timestamp) / 1_000_000,
                    ).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

// ─── Warden: Room Management ──────────────────────────────────────────────────
function RoomManagement() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();
  const [principalId, setPrincipalId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [studentName, setStudentName] = useState("");

  const { data: assignments, isLoading } = useQuery({
    queryKey: ["allRoomAssignments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRoomAssignments();
    },
    enabled: !!actor && !isFetching,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      const p = Principal.fromText(principalId);
      await actor.assignRoom(p, roomId, studentName);
    },
    onSuccess: () => {
      toast.success("Room assigned successfully!");
      queryClient.invalidateQueries({ queryKey: ["allRoomAssignments"] });
      setPrincipalId("");
      setRoomId("");
      setStudentName("");
    },
    onError: (e: Error) => toast.error(e.message || "Failed to assign room"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!principalId || !roomId || !studentName) {
      toast.error("Please fill in all fields");
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-semibold text-primary">
        Room Management
      </h2>

      <Card className="shadow-card max-w-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Assign Room to Student</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="warden-principal">Student Principal ID</Label>
              <Input
                id="warden-principal"
                placeholder="aaaaa-bbbbb-..."
                value={principalId}
                onChange={(e) => setPrincipalId(e.target.value)}
                data-ocid="roommanage.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="warden-room">Room ID</Label>
              <Input
                id="warden-room"
                placeholder="e.g. A-101"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="warden-name">Student Name</Label>
              <Input
                id="warden-name"
                placeholder="Full name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={mutation.isPending || isFetching}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              data-ocid="roommanage.submit_button"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Assigning...
                </>
              ) : (
                "Assign Room"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-display text-lg font-semibold text-primary mb-3">
          All Room Assignments
        </h3>
        {isLoading ? (
          <div
            className="flex justify-center py-8"
            data-ocid="roommanage.loading_state"
          >
            <Loader2 className="h-6 w-6 animate-spin text-accent" />
          </div>
        ) : !assignments || assignments.length === 0 ? (
          <Card data-ocid="roommanage.empty_state">
            <CardContent className="py-12 text-center text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No room assignments yet.</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room ID</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Principal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((a, idx) => (
                  <TableRow
                    key={a.roomId}
                    data-ocid={`roommanage.item.${idx + 1}`}
                  >
                    <TableCell className="font-medium">{a.roomId}</TableCell>
                    <TableCell>{a.studentName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground break-all">
                      {a.studentId.toString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Warden: Food Overview ────────────────────────────────────────────────────
function FoodOverview() {
  const { actor, isFetching } = useActor();
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [searchDate, setSearchDate] = useState(today);

  const { data, isLoading } = useQuery({
    queryKey: ["foodByDate", searchDate],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFoodAttendanceByDate(searchDate);
    },
    enabled: !!actor && !isFetching,
  });

  const byMeal = (() => {
    if (!data) return {};
    return data.reduce<Record<string, FoodAttendance[]>>((acc, a) => {
      acc[a.meal] = acc[a.meal] || [];
      acc[a.meal].push(a);
      return acc;
    }, {});
  })();

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-semibold text-primary">
        Food Attendance Overview
      </h2>
      <div className="flex gap-2 max-w-sm">
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          data-ocid="foodoverview.input"
        />
        <Button
          onClick={() => setSearchDate(date)}
          className="bg-accent hover:bg-accent/90 text-accent-foreground"
          data-ocid="foodoverview.button"
        >
          View
        </Button>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-10"
          data-ocid="foodoverview.loading_state"
        >
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : !data || data.length === 0 ? (
        <Card data-ocid="foodoverview.empty_state">
          <CardContent className="py-12 text-center text-muted-foreground">
            <UtensilsCrossed className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No food attendance data for {searchDate}.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(byMeal).map(([mealName, records]) => (
            <Card key={mealName} className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="capitalize flex items-center gap-2">
                  <UtensilsCrossed className="h-4 w-4 text-accent" />
                  {mealName}
                  <Badge className="ml-auto bg-accent/15 text-accent border-accent/30">
                    {records.filter((r) => r.attending).length} attending
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records.map((r, idx) => (
                      <TableRow
                        key={r.studentId.toString()}
                        data-ocid={`foodoverview.item.${idx + 1}`}
                      >
                        <TableCell className="text-xs break-all">
                          {r.studentId.toString()}
                        </TableCell>
                        <TableCell>
                          {r.attending ? (
                            <Badge className="bg-accent/15 text-accent border-accent/30">
                              Attending
                            </Badge>
                          ) : (
                            <Badge
                              variant="destructive"
                              className="bg-destructive/15 text-destructive border-destructive/30"
                            >
                              Absent
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
export default function App() {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const [view, setView] = useState<AppView>("login");
  const [role, setRole] = useState<Role>("student");

  const isLoggingIn = loginStatus === "logging-in";
  const principal = identity?.getPrincipal().toString();

  const handleLogin = async (selectedRole: Role) => {
    setRole(selectedRole);
    await login();
    setView(selectedRole);
  };

  const handleLogout = () => {
    clear();
    setView("login");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <header className="bg-primary text-primary-foreground shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-accent" />
              <span className="font-display font-bold text-xl tracking-tight">
                HostelHub
              </span>
            </div>
            {view !== "login" && (
              <div className="flex items-center gap-3">
                <Badge className="capitalize bg-accent/20 text-accent-foreground border-accent/40">
                  {role === "warden" ? (
                    <ShieldCheck className="h-3 w-3 mr-1" />
                  ) : (
                    <Users className="h-3 w-3 mr-1" />
                  )}
                  {role}
                </Badge>
                {principal && (
                  <span className="text-xs opacity-60 hidden sm:block max-w-[120px] truncate">
                    {principal}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-primary-foreground hover:bg-primary-foreground/10"
                  data-ocid="nav.button"
                >
                  <LogOut className="h-4 w-4 mr-1" /> Logout
                </Button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {/* ── Login ── */}
            {view === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-center min-h-[calc(100vh-60px)] px-4 py-12"
              >
                <div className="w-full max-w-md space-y-8">
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-2">
                      <Building2 className="h-8 w-8 text-accent" />
                    </div>
                    <h1 className="font-display text-4xl font-bold text-primary">
                      HostelHub
                    </h1>
                    <p className="text-muted-foreground">
                      Hostel Management System — Rate, Track, Manage
                    </p>
                  </div>

                  <Card className="shadow-card">
                    <CardContent className="pt-6 space-y-4">
                      <p className="text-sm text-center text-muted-foreground">
                        Select your role to continue
                      </p>
                      <Button
                        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 text-base"
                        onClick={() => handleLogin("student")}
                        disabled={isLoggingIn}
                        data-ocid="login.primary_button"
                      >
                        {isLoggingIn && role === "student" ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                            Logging in...
                          </>
                        ) : (
                          <>
                            <Users className="mr-2 h-5 w-5" /> Login as Student
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full h-12 text-base border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                        onClick={() => handleLogin("warden")}
                        disabled={isLoggingIn}
                        data-ocid="login.secondary_button"
                      >
                        {isLoggingIn && role === "warden" ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                            Logging in...
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="mr-2 h-5 w-5" /> Login as
                            Warden
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-2 gap-3 text-center">
                    {[
                      { icon: Star, label: "Hygiene Ratings" },
                      { icon: UtensilsCrossed, label: "Food Attendance" },
                      { icon: BedDouble, label: "Room Management" },
                      { icon: LayoutDashboard, label: "Warden Dashboard" },
                    ].map((f) => (
                      <div
                        key={f.label}
                        className="flex items-center gap-2 p-3 rounded-lg bg-card border border-border text-sm text-muted-foreground"
                      >
                        <f.icon className="h-4 w-4 text-accent flex-shrink-0" />
                        {f.label}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Student View ── */}
            {view === "student" && (
              <motion.div
                key="student"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
                className="max-w-6xl mx-auto px-4 py-8"
              >
                <Tabs defaultValue="my-room">
                  <TabsList
                    className="mb-6 bg-card border border-border"
                    data-ocid="student.tab"
                  >
                    <TabsTrigger
                      value="my-room"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <BedDouble className="h-4 w-4 mr-1.5" /> My Room
                    </TabsTrigger>
                    <TabsTrigger
                      value="rate-hygiene"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <Star className="h-4 w-4 mr-1.5" /> Rate Hygiene
                    </TabsTrigger>
                    <TabsTrigger
                      value="my-ratings"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <ClipboardList className="h-4 w-4 mr-1.5" /> My Ratings
                    </TabsTrigger>
                    <TabsTrigger
                      value="food"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <UtensilsCrossed className="h-4 w-4 mr-1.5" /> Food
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="my-room">
                    <MyRoomTab />
                  </TabsContent>
                  <TabsContent value="rate-hygiene">
                    <RateHygieneTab />
                  </TabsContent>
                  <TabsContent value="my-ratings">
                    <MyRatingsTab />
                  </TabsContent>
                  <TabsContent value="food">
                    <FoodAttendanceTab />
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}

            {/* ── Warden View ── */}
            {view === "warden" && (
              <motion.div
                key="warden"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
                className="max-w-6xl mx-auto px-4 py-8"
              >
                <Tabs defaultValue="dashboard">
                  <TabsList
                    className="mb-6 bg-card border border-border"
                    data-ocid="warden.tab"
                  >
                    <TabsTrigger
                      value="dashboard"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <LayoutDashboard className="h-4 w-4 mr-1.5" /> Dashboard
                    </TabsTrigger>
                    <TabsTrigger
                      value="reports"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <ClipboardList className="h-4 w-4 mr-1.5" /> Reports
                    </TabsTrigger>
                    <TabsTrigger
                      value="rooms"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <BedDouble className="h-4 w-4 mr-1.5" /> Rooms
                    </TabsTrigger>
                    <TabsTrigger
                      value="food"
                      className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                    >
                      <UtensilsCrossed className="h-4 w-4 mr-1.5" /> Food
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="dashboard">
                    <WardenDashboard />
                  </TabsContent>
                  <TabsContent value="reports">
                    <HygieneReports />
                  </TabsContent>
                  <TabsContent value="rooms">
                    <RoomManagement />
                  </TabsContent>
                  <TabsContent value="food">
                    <FoodOverview />
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-card py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with{" "}
          <span className="text-destructive">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </>
  );
}
