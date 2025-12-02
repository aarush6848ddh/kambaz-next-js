"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FormControl } from "react-bootstrap";
import { FaUserCircle, FaPencilAlt, FaCheck } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import { useSelector } from "react-redux";
import * as client from "../client";

export default function PeopleDetails() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const params = useParams();
  const router = useRouter();
  const uid = params?.uid as string;
  const { currentUser } = useSelector((state: any) => state.accountReducer);

  const fetchUser = async () => {
    if (uid) {
      const userData = await client.findUserById(uid);
      setUser(userData);
    }
  };

  const handleDeleteUser = async () => {
    if (!uid) return;
    
    // Check if user has permission
    if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "FACULTY")) {
      alert("You do not have permission to delete users. Only ADMIN and FACULTY can delete users.");
      return;
    }

    // Confirm deletion
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user?.firstName} ${user?.lastName}? This action cannot be undone.`
    );
    
    if (!confirmed) return;

    try {
      await client.deleteUser(uid);
      alert("User deleted successfully!");
      router.back();
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert("You do not have permission to delete users. Please make sure you are logged in as ADMIN or FACULTY.");
      } else if (error.response?.status === 401) {
        alert("You must be logged in to delete users. Please sign in and try again.");
        router.push("/Account/Signin");
      } else {
        alert(error.response?.data?.message || error.message || "Failed to delete user. Please try again.");
      }
    }
  };

  const saveUser = async () => {
    if (!user || !name.trim()) return;
    const [firstName, ...lastNameParts] = name.split(" ");
    const lastName = lastNameParts.join(" ") || "";
    const updatedUser = { ...user, firstName, lastName };
    const savedUser = await client.updateUser(updatedUser);
    setUser(savedUser || updatedUser);
    setEditing(false);
    router.back();
  };

  useEffect(() => {
    fetchUser();
  }, [uid]);

  if (!uid) {
    return null;
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 bg-white"
      style={{ zIndex: 1000, overflow: "auto" }}
    >
      <div className="p-4">
        <div className="d-flex justify-content-end mb-3">
          <button
            className="btn btn-link text-decoration-none"
            onClick={() => router.back()}
          >
            <IoCloseSharp className="fs-1" />
          </button>
        </div>
        {user && (
          <div className="text-center">
            <FaUserCircle className="fs-1 mb-3 text-secondary" />
            <div className="text-danger fs-4 position-relative">
              {!editing && (
                <FaPencilAlt
                  onClick={() => {
                    setName(`${user.firstName} ${user.lastName}`);
                    setEditing(true);
                  }}
                  className="float-end fs-5 mt-2 wd-edit"
                  style={{ cursor: "pointer" }}
                />
              )}
              {editing && (
                <FaCheck
                  onClick={saveUser}
                  className="float-end fs-5 mt-2 me-2 wd-save"
                  style={{ cursor: "pointer" }}
                />
              )}
              {!editing && (
                <div
                  className="wd-name"
                  onClick={() => {
                    setName(`${user.firstName} ${user.lastName}`);
                    setEditing(true);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {user.firstName} {user.lastName}
                </div>
              )}
              {editing && (
                <FormControl
                  className="w-50 mx-auto wd-edit-name"
                  defaultValue={`${user.firstName} ${user.lastName}`}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      saveUser();
                    }
                  }}
                  autoFocus
                />
              )}
            </div>
            <div className="mt-4">
              <p><strong>Roles:</strong> {user.role}</p>
              <p><strong>Login ID:</strong> {user.loginId || user.username}</p>
              <p><strong>Section:</strong> {user.section || "N/A"}</p>
              <p><strong>Total Activity:</strong> {user.totalActivity || "N/A"}</p>
            </div>
            <hr />
            <div className="mt-4 d-flex justify-content-between">
              <button
                onClick={() => router.back()}
                className="btn btn-secondary wd-cancel"
              >
                Cancel
              </button>
              {(currentUser?.role === "ADMIN" || currentUser?.role === "FACULTY") && (
                <button
                  onClick={handleDeleteUser}
                  className="btn btn-danger wd-delete"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

