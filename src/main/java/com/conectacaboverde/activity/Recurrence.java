package com.conectacaboverde.activity;

import java.time.*;
import java.util.*;
import static com.conectacaboverde.activity.ActivityDTO.*;
import static com.conectacaboverde.admin.AdminAccess.bad;

/** Bounded venue-local recurrence. No persistent generated sessions. */
public final class Recurrence {
 private Recurrence(){}
 public static void validate(List<Rule> rules,List<ExceptionDate> exceptions){
  if(rules==null||rules.isEmpty()||rules.size()>28||exceptions==null||exceptions.size()>180)throw bad("Adicione entre 1 e 28 horários e até 180 exceções.");
  var ids=new HashMap<String,Rule>();
  for(var r:rules){
   if(r==null||r.id()==null||!r.id().matches("[a-zA-Z0-9-]{1,40}")||ids.putIfAbsent(r.id(),r)!=null||r.weekday()<1||r.weekday()>7||r.startTime()==null||r.endTime()==null||!r.startTime().isBefore(r.endTime())||r.startDate()!=null&&r.endDate()!=null&&r.startDate().isAfter(r.endDate())||r.capacity()!=null&&(r.capacity()<1||r.capacity()>10000))throw bad("Horário inválido.");
  }
  var keys=new HashSet<String>();
  for(var e:exceptions){
   if(e==null||e.date()==null||e.ruleId()==null||!ids.containsKey(e.ruleId())||!occurs(ids.get(e.ruleId()),e.date())||!keys.add(e.ruleId()+":"+e.date())||!e.cancelled()&&(e.newStart()==null||e.newEnd()==null||!e.newStart().isBefore(e.newEnd())))throw bad("Exceção de horário inválida.");
  }
 }
 static boolean occurs(Rule r,LocalDate d){return r.weekday()==d.getDayOfWeek().getValue()&&(r.startDate()==null||!d.isBefore(r.startDate()))&&(r.endDate()==null||!d.isAfter(r.endDate()));}
 public static List<Session> expand(List<Rule> rules,List<ExceptionDate> exceptions,ZoneId zone,LocalDate from,LocalDate to){
  if(from==null||to==null||from.isAfter(to)||java.time.temporal.ChronoUnit.DAYS.between(from,to)>31)throw bad("Intervalo de agenda máximo: 32 dias.");
  var result=new ArrayList<Session>();var byDate=new HashMap<String,ExceptionDate>();
  for(var e:exceptions)byDate.put(e.ruleId()+":"+e.date(),e);
  for(var d=from;!d.isAfter(to);d=d.plusDays(1))for(var r:rules){
   if(r.paused()||!occurs(r,d))continue;var ex=byDate.get(r.id()+":"+d);if(ex!=null&&ex.cancelled())continue;
   var start=ex==null?r.startTime():ex.newStart();var end=ex==null?r.endTime():ex.newEnd();
   var localStart=d.atTime(start);var localEnd=d.atTime(end);
   // Skip nonexistent times at DST transitions instead of silently shifting a session.
   if(zone.getRules().getValidOffsets(localStart).isEmpty()||zone.getRules().getValidOffsets(localEnd).isEmpty())continue;
   result.add(new Session(r.id(),d,start,end,zone.getId(),localStart.atZone(zone).toInstant(),localEnd.atZone(zone).toInstant(),r.capacity()));
  }
  result.sort(Comparator.comparing(Session::startsAt));return result;
 }
}
