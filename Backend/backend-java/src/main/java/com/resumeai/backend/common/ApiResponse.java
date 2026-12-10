package com.resumeai.backend.common;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;

@Getter @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

      private final boolean success;
      private final T data;
      private final String message;
      private final String errorCode;

      public static <T> ApiResponse<T> ok(T data){
            return ApiResponse.<T>builder().success(true).data(data).build();
      }

      public static <T> ApiResponse<T> ok(T data, String message){
            return ApiResponse.<T>builder().success(true).data(data).message(message).build();
      }

      public static <T> ApiResponse<T> error(String message, String errorCode){
            return ApiResponse.<T>builder().success(false).message(message).errorCode(errorCode).build();
      }
}
