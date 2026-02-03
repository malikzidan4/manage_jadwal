#!/usr/bin/env python3
"""
Task Modal Debug Toolkit - Installation & Usage Helper
This script helps verify the debugging toolkit is properly set up
"""

import os
import json
from datetime import datetime

class DebugToolkitHelper:
    def __init__(self):
        self.toolkit_files = [
            'debug-console.html',
            'test-isolated-modal.html',
            'test-task-modal-comprehensive.html',
            'DEBUG_SUMMARY.md',
            'DEBUGGING_GUIDE.md',
            'DEBUGGING_INDEX.md',
            'QUICK_DEBUG_GUIDE.md',
            'README_DEBUGGING.md',
            'TOOLKIT_ACTION_SUMMARY.md',
        ]
        
    def check_files(self, base_path):
        """Check if all toolkit files exist"""
        print("\n" + "="*60)
        print("🔍 DEBUG TOOLKIT - FILE VERIFICATION")
        print("="*60)
        
        missing = []
        found = []
        
        for file in self.toolkit_files:
            path = os.path.join(base_path, file)
            if os.path.exists(path):
                found.append(file)
                print(f"✓ {file}")
            else:
                missing.append(file)
                print(f"✗ {file} (MISSING)")
        
        print("\n" + "-"*60)
        print(f"Found: {len(found)}/{len(self.toolkit_files)} files")
        
        if missing:
            print(f"\n⚠️  Missing {len(missing)} files:")
            for file in missing:
                print(f"   - {file}")
        else:
            print("\n✓ All toolkit files present!")
        
        return len(missing) == 0
    
    def check_logging(self, ui_manager_path):
        """Check if logging was added to ui-manager.js"""
        print("\n" + "="*60)
        print("🔍 LOGGING VERIFICATION")
        print("="*60)
        
        try:
            with open(ui_manager_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
            logging_markers = [
                '[openTaskModal]',
                '[Task Button Click]',
                'console.log'
            ]
            
            found_logs = {}
            for marker in logging_markers:
                count = content.count(marker)
                found_logs[marker] = count
                status = "✓" if count > 0 else "✗"
                print(f"{status} {marker}: {count} occurrences")
            
            return all(count > 0 for count in found_logs.values())
            
        except Exception as e:
            print(f"✗ Error checking ui-manager.js: {e}")
            return False
    
    def print_quick_start(self):
        """Print quick start guide"""
        print("\n" + "="*60)
        print("🚀 QUICK START GUIDE")
        print("="*60)
        
        steps = [
            ("1. OPEN BROWSER", "Open debug-console.html"),
            ("2. CLICK TEST", "Click 'Full Diagnostic' button"),
            ("3. WAIT", "Wait 15-20 seconds for tests"),
            ("4. SCREENSHOT", "Take screenshot of results"),
            ("5. REPORT", "Report which tests failed (if any)"),
        ]
        
        for step, desc in steps:
            print(f"\n{step}")
            print(f"   → {desc}")
        
        print("\n" + "-"*60)
        print("Expected: All tests show ✓ (green)")
        print("If error: Take screenshot of ✗ (red) items")
    
    def print_troubleshooting(self):
        """Print troubleshooting guide"""
        print("\n" + "="*60)
        print("⚙️  TROUBLESHOOTING")
        print("="*60)
        
        issues = {
            "debug-console.html won't load": [
                "1. Make sure browser can find the file",
                "2. Try opening with full path",
                "3. Try different browser (Chrome, Firefox)",
            ],
            "Tests show errors": [
                "1. Note which test is failing",
                "2. Take screenshot of error",
                "3. Send to developer",
            ],
            "All tests pass but modal still doesn't work": [
                "1. Open index.html",
                "2. Press F12 for DevTools",
                "3. Click task button",
                "4. Look for [openTaskModal] in console",
                "5. Copy any error messages",
            ],
        }
        
        for issue, solutions in issues.items():
            print(f"\nIssue: {issue}")
            for solution in solutions:
                print(f"  {solution}")
    
    def run_full_check(self, base_path):
        """Run complete verification"""
        print("\n\n")
        print("╔" + "="*58 + "╗")
        print("║" + " "*58 + "║")
        print("║" + "  DEBUG TOOLKIT - COMPLETE VERIFICATION".center(58) + "║")
        print("║" + " "*58 + "║")
        print("╚" + "="*58 + "╝")
        
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"\nTimestamp: {timestamp}")
        print(f"Location: {base_path}")
        
        # Check files
        files_ok = self.check_files(base_path)
        
        # Check logging
        ui_manager = os.path.join(base_path, 'js', 'ui-manager.js')
        if os.path.exists(ui_manager):
            logging_ok = self.check_logging(ui_manager)
        else:
            print("\n✗ ui-manager.js not found")
            logging_ok = False
        
        # Print guides
        self.print_quick_start()
        self.print_troubleshooting()
        
        # Print summary
        print("\n" + "="*60)
        print("📊 VERIFICATION SUMMARY")
        print("="*60)
        print(f"Files check: {'✓ PASS' if files_ok else '✗ FAIL'}")
        print(f"Logging check: {'✓ PASS' if logging_ok else '✗ FAIL'}")
        
        if files_ok and logging_ok:
            print("\n✓ DEBUG TOOLKIT IS READY!")
            print("\nNext step: Open debug-console.html and start testing")
        else:
            print("\n⚠️  Some checks failed. Please verify setup.")
        
        print("\n" + "="*60 + "\n")

if __name__ == "__main__":
    # Use current directory
    base_path = os.getcwd()
    
    helper = DebugToolkitHelper()
    helper.run_full_check(base_path)
    
    print("For detailed documentation, see:")
    print("  - TOOLKIT_ACTION_SUMMARY.md (Start here)")
    print("  - DEBUGGING_INDEX.md (Complete file index)")
    print("  - QUICK_DEBUG_GUIDE.md (Quick reference)")
