"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Table, FormControl, FormSelect, Button } from "react-bootstrap";
import { FaUserCircle, FaPlus } from "react-icons/fa";
import * as client from "../client";

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [role, setRole] = useState<string>("");
  const [name, setName] = useState<string>("");

  const fetchUsers = async () => {
    const users = await client.findAllUsers();
    setUsers(users);
  };

  const filterUsersByRole = async (selectedRole: string) => {
    setRole(selectedRole);
    if (selectedRole) {
      const users = await client.findUsersByRole(selectedRole);
      setUsers(users);
    } else {
      fetchUsers();
    }
  };

  const filterUsersByName = async (partialName: string) => {
    setName(partialName);
    if (partialName) {
      const users = await client.findUsersByPartialName(partialName);
      setUsers(users);
    } else {
      fetchUsers();
    }
  };

  const createUser = async () => {
    try {
      const user = await client.createUser({
        firstName: "New",
        lastName: `User${users.length + 1}`,
        username: `newuser${Date.now()}`,
        password: "password123",
        email: `email${users.length + 1}@neu.edu`,
        section: "S101",
        role: "STUDENT",
      });
      // Only add to state if creation was successful
      setUsers([...users, user]);
      // Refresh the list to ensure we have the latest data from the database
      await fetchUsers();
    } catch (error: any) {
      alert(error.message || "Failed to create user. Please try again.");
      console.error("Error creating user:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Users</h3>
        <Button onClick={createUser} variant="danger" className="wd-add-people">
          <FaPlus className="me-2" />
          Users
        </Button>
      </div>
      <div className="mb-3">
        <FormControl
          placeholder="Search people"
          value={name}
          onChange={(e) => filterUsersByName(e.target.value)}
          className="mb-2"
        />
        <FormSelect
          value={role}
          onChange={(e) => filterUsersByRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </FormSelect>
      </div>
      <div id="wd-people-table">
        <Table striped>
          <thead>
            <tr>
              <th>Name</th>
              <th>Login ID</th>
              <th>Section</th>
              <th>Role</th>
              <th>Last Activity</th>
              <th>Total Activity</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user: any) => (
              <tr key={user._id}>
                <td className="wd-full-name text-nowrap">
                  <Link href={`/Account/Users/${user._id}`} className="text-decoration-none text-danger">
                    <FaUserCircle className="me-2 fs-1 text-secondary" />
                    <span className="wd-first-name">{user.firstName}</span>{" "}
                    <span className="wd-last-name">{user.lastName}</span>
                  </Link>
                </td>
                <td className="wd-login-id">{user.loginId || user.username}</td>
                <td className="wd-section">{user.section}</td>
                <td className="wd-role">{user.role}</td>
                <td className="wd-last-activity">{user.lastActivity || "N/A"}</td>
                <td className="wd-total-activity">{user.totalActivity || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
}

