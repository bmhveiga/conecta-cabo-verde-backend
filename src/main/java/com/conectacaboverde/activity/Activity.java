package com.conectacaboverde.activity;

import jakarta.persistence.*;
import java.time.*;
import java.util.*;

@Entity
@Table(name="activities",indexes={@Index(columnList="status,category_id"),@Index(columnList="owner_id"),@Index(columnList="business_id"),@Index(columnList="country,region,city")})
class Activity {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
    @Column(nullable=false) Long ownerId;
    Long businessId;
    @Column(length=120) String title,instructor;
    @Column(length=240) String summary;
    @Column(length=4000) String description;
    String categoryId,subcategory,format,groupType,level,audience,language,priceMode,currency,country,region,city,zone;
    @Column(length=150) String locality;
    @Column(length=600) String materials,instructions;
    Integer minimumAge;
    Long amount;
    @Enumerated(EnumType.STRING) Status status=Status.DRAFT;
    enum Status { DRAFT,PENDING,PUBLISHED,PAUSED,REJECTED,ARCHIVED }
    boolean example, moderationHold;
    String sampleImage;
    Instant createdAt=Instant.now(),updatedAt=Instant.now(),publishedAt;
    @Column(length=500) String moderationReason;
    @Column(length=5000) String searchText;
    @ElementCollection @CollectionTable(name="activity_contacts",joinColumns=@JoinColumn(name="activity_id"))
    @MapKeyColumn(name="contact_type") @Column(name="contact_value",length=500) Map<String,String> contacts=new LinkedHashMap<>();
    @ElementCollection @CollectionTable(name="activity_rules",joinColumns=@JoinColumn(name="activity_id")) @OrderColumn(name="position") List<Rule> rules=new ArrayList<>();
    @ElementCollection @CollectionTable(name="activity_exceptions",joinColumns=@JoinColumn(name="activity_id")) @OrderColumn(name="position") List<ExceptionDate> exceptions=new ArrayList<>();
    @ElementCollection @CollectionTable(name="activity_photos",joinColumns=@JoinColumn(name="activity_id")) @OrderColumn(name="position") List<Photo> photos=new ArrayList<>();
    @Embeddable static class Rule {
        String ruleId; int weekday; LocalTime startTime,endTime; LocalDate startDate,endDate; Integer capacity; boolean paused;
        protected Rule(){}
        Rule(ActivityDTO.Rule r){ruleId=r.id();weekday=r.weekday();startTime=r.startTime();endTime=r.endTime();startDate=r.startDate();endDate=r.endDate();capacity=r.capacity();paused=r.paused();}
    }
    @Embeddable static class ExceptionDate {
        String ruleId; LocalDate sessionDate; boolean cancelled; LocalTime newStart,newEnd;
        protected ExceptionDate(){}
        ExceptionDate(ActivityDTO.ExceptionDate e){ruleId=e.ruleId();sessionDate=e.date();cancelled=e.cancelled();newStart=e.newStart();newEnd=e.newEnd();}
    }
    @Embeddable static class Photo {
        String photoId,fullKey,thumbKey,contentType;
        protected Photo(){}
        Photo(String id,String full,String thumb,String type){photoId=id;fullKey=full;thumbKey=thumb;contentType=type;}
    }
}
