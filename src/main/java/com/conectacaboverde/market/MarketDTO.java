package com.conectacaboverde.market;
import java.time.Instant;
import java.util.*;
public class MarketDTO {
 public record Draft(String title,String description,String categoryId,String subcategory,String type,String condition,String priceMode,Long amount,String currency,String country,String region,String city,String contact,String contactValue,Long businessId,Map<String,String> attributes){}
 public record Ad(Long id,String title,String description,String categoryId,String subcategory,String type,String condition,String priceMode,Long amount,String currency,String country,String region,String city,String contact,String contactValue,Long businessId,String advertiser,Map<String,String> attributes,List<String> images,List<String> thumbnails,String status,Instant createdAt,Instant publishedAt,Instant expiresAt,boolean example){}
 public record Results(List<Ad> items,long total,int pages){}
 public record Report(Long id,Long listingId,String reason,Instant createdAt){}
 public record Action(String action,Boolean accepted){}
 public record Reason(String reason){}
 public record Order(List<String> ids){}
}
