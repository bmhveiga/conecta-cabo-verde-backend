package com.conectacaboverde.admin;
import jakarta.persistence.*;
@Entity @Table(name="platform_settings")
class PlatformSetting {
 @Id @Column(length=100) String settingKey;
 @Column(length=2000,nullable=false) String settingValue;
 protected PlatformSetting(){}
 PlatformSetting(String key,String value){settingKey=key;settingValue=value;}
}
