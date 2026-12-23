package com.conectacaboverde.activity;
import jakarta.persistence.*;
@Entity @Table(name="activity_favorites",uniqueConstraints=@UniqueConstraint(columnNames={"user_id","activity_id"}))
class ActivityFavorite {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id; Long userId,activityId;
 protected ActivityFavorite(){}
 ActivityFavorite(Long user,Long activity){userId=user;activityId=activity;}
}
