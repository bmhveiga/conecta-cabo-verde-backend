package com.conectacaboverde.user.entity;
public enum Role {
 ADMIN, BUSINESS_OWNER, USER, MODERATOR, SUPER_ADMIN;
 public boolean isAdmin(){return this==ADMIN||this==SUPER_ADMIN;}
 public boolean canModerate(){return isAdmin()||this==MODERATOR;}
}
