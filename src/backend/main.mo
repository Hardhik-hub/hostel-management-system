import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Result "mo:core/Result";
import Runtime "mo:core/Runtime";

actor {
  // Hygiene ratings
  type HygieneRatingId = Nat;
  type HygieneRating = {
    roomId : Text;
    roomCleanliness : Nat;
    washroomHygiene : Nat;
    comment : Text;
    timestamp : Int;
  };

  type FoodAttendanceId = Nat;
  type FoodAttendance = {
    studentId : Principal;
    date : Text;
    meal : Text; // "breakfast"|"lunch"|"dinner"
    attending : Bool;
    timestamp : Int;
  };

  type RoomAssignmentId = Nat;
  type RoomAssignment = {
    studentId : Principal;
    roomId : Text;
    studentName : Text;
  };

  module HygieneRating {
    public func compare(first : HygieneRating, second : HygieneRating) : Order.Order {
      Int.compare(first.timestamp, second.timestamp);
    };
  };

  module FoodAttendance {
    public func compare(first : FoodAttendance, second : FoodAttendance) : Order.Order {
      Int.compare(first.timestamp, second.timestamp);
    };
  };

  module RoomAssignment {
    public func compare(first : RoomAssignment, second : RoomAssignment) : Order.Order {
      Text.compare(first.studentName, second.studentName);
    };
  };

  // Hygiene Rating Store
  let hygieneRatingStore = Map.empty<HygieneRatingId, HygieneRating>();
  let foodAttendanceStore = Map.empty<FoodAttendanceId, FoodAttendance>();
  let roomAssignmentStore = Map.empty<RoomAssignmentId, RoomAssignment>();

  var nextHygieneRatingId = 0;
  var nextFoodAttendanceId = 0;
  var nextRoomAssignmentId = 0;

  func getNewHygieneRatingId() : HygieneRatingId {
    let id = nextHygieneRatingId;
    nextHygieneRatingId += 1;
    id;
  };

  func getNewFoodAttendanceId() : FoodAttendanceId {
    let id = nextFoodAttendanceId;
    nextFoodAttendanceId += 1;
    id;
  };

  func getNewRoomAssignmentId() : RoomAssignmentId {
    let id = nextRoomAssignmentId;
    nextRoomAssignmentId += 1;
    id;
  };

  // Hygiene ratings
  public shared ({ caller }) func submitHygieneRating(roomId : Text, roomCleanliness : Nat, washroomHygiene : Nat, comment : Text) : async () {
    if (roomCleanliness < 1 or roomCleanliness > 5) { Runtime.trap("Cleanliness rating must be between 1 and 5") };
    if (washroomHygiene < 1 or washroomHygiene > 5) { Runtime.trap("Hygiene rating must be between 1 and 5") };

    let id = getNewHygieneRatingId();

    let newRating : HygieneRating = {
      roomId;
      roomCleanliness;
      washroomHygiene;
      comment;
      timestamp = Time.now();
    };

    hygieneRatingStore.add(id, newRating);
  };

  // Individual views
  public query ({ caller }) func getMyRatings() : async [HygieneRating] {
    hygieneRatingStore.values().toArray();
  };

  public shared query ({ caller }) func getMyFoodAttendance() : async [FoodAttendance] {
    foodAttendanceStore.values().toArray();
  };

  public query ({ caller }) func getMyRoomAssignments() : async [RoomAssignment] {
    roomAssignmentStore.values().toArray().filter(func(x) { x.studentId == caller }).sort();
  };

  // Warden views
  public shared query ({ caller }) func getAllRatings() : async [HygieneRating] {
    hygieneRatingStore.values().toArray();
  };

  public query ({ caller }) func getRatingsByRoom(roomId : Text) : async [HygieneRating] {
    hygieneRatingStore.values().toArray().filter(func(x) { x.roomId == roomId }).sort();
  };

  public shared query ({ caller }) func getFoodAttendanceByDate(date : Text) : async [FoodAttendance] {
    foodAttendanceStore.values().toArray().filter(func(x) { x.date == date }).sort();
  };

  public query ({ caller }) func getMealAttendanceByDate(date : Text, meal : Text) : async [FoodAttendance] {
    foodAttendanceStore.values().toArray().filter(func(x) { x.date == date and x.meal == meal });
  };

  public shared query ({ caller }) func getAllRoomAssignments() : async [RoomAssignment] {
    roomAssignmentStore.values().toArray();
  };

  // Meal attendance
  public shared ({ caller }) func recordMealAttendance(date : Text, meal : Text, attending : Bool) : async () {
    let id = getNewFoodAttendanceId();

    let newAttendance : FoodAttendance = {
      studentId = caller;
      date;
      meal;
      attending;
      timestamp = Time.now();
    };

    foodAttendanceStore.add(id, newAttendance);
  };

  // Room assignment
  public shared ({ caller }) func assignRoom(studentId : Principal, roomId : Text, studentName : Text) : async () {
    let id = getNewRoomAssignmentId();

    let assignment : RoomAssignment = {
      studentId;
      roomId;
      studentName;
    };

    roomAssignmentStore.add(id, assignment);
  };
};
