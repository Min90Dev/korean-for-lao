package android.webkit;
// Compile-time stand-in: the device's own android.webkit.JavascriptInterface is used at runtime.
import java.lang.annotation.*;
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD)
public @interface JavascriptInterface {}
