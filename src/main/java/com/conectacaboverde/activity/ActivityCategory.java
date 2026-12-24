package com.conectacaboverde.activity;
import jakarta.persistence.*;
import java.util.*;
@Entity @Table(name="activity_categories")
class ActivityCategory {
 @Id String id;
 String name; boolean archived;
 @ElementCollection @CollectionTable(name="activity_subcategories",joinColumns=@JoinColumn(name="category_id")) @OrderColumn(name="position") @Column(name="name") List<String> subcategories=new ArrayList<>();
 protected ActivityCategory(){}
 ActivityCategory(String id,String name,List<String> subs){this.id=id;this.name=name;subcategories.addAll(subs);}
}
