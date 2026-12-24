package com.conectacaboverde.activity;
import java.time.*;
import java.util.*;
public final class ActivityDTO {
 private ActivityDTO(){}
 public record Rule(String id,int weekday,LocalTime startTime,LocalTime endTime,LocalDate startDate,LocalDate endDate,Integer capacity,boolean paused){}
 public record ExceptionDate(String ruleId,LocalDate date,boolean cancelled,LocalTime newStart,LocalTime newEnd){}
 public record Session(String ruleId,LocalDate date,LocalTime startTime,LocalTime endTime,String zone,Instant startsAt,Instant endsAt,Integer capacity){}
 public record Draft(String title,String summary,String description,String categoryId,String subcategory,String instructor,Long businessId,String level,String audience,Integer minimumAge,String language,String materials,String instructions,String format,String groupType,String priceMode,Long amount,String currency,String country,String region,String city,String locality,String zone,Map<String,String> contacts,List<Rule> rules,List<ExceptionDate> exceptions){}
 public record View(Long id,Draft data,String categoryName,String status,boolean example,boolean moderationHold,String moderationReason,Instant createdAt,Instant publishedAt,List<String> images,List<String> thumbnails,List<Session> sessions){}
 public record Results(List<View> items,long total,int pages,boolean limited){}
 public record Category(String id,String name,List<String> subcategories,boolean archived){}
 public record Action(String action,String reason){}
 public record ReportInput(String reason){}
 public record ReportView(Long id,Long activityId,String reason,Instant createdAt){}
}
