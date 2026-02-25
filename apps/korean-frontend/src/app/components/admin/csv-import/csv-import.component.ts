import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';

interface ImportResult {
  success: boolean;
  imported: number;
  errors: string[];
  duplicates: number;
}

@Component({
  selector: 'app-csv-import',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-6">
            <div class="flex items-center space-x-4">
              <button 
                (click)="goBack()"
                class="p-2 text-gray-400 hover:text-gray-600">
                ←
              </button>
              <h1 class="text-3xl font-bold text-gray-900">
                CSV Import - {{importType === 'vocabulary' ? 'Vocabulary' : 'Grammar'}}
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Instructions -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 class="text-lg font-semibold text-blue-900 mb-4">CSV Format Instructions</h3>
          
          <div *ngIf="importType === 'vocabulary'">
            <p class="text-blue-800 mb-4">Your CSV file should contain the following columns in this exact order:</p>
            <div class="bg-white rounded border p-4 mb-4">
              <code class="text-sm">korean,english,pronunciation,category,difficulty_level,examples</code>
            </div>
            <ul class="text-sm text-blue-700 space-y-2">
              <li><strong>korean:</strong> Korean word/phrase (required)</li>
              <li><strong>english:</strong> English translation (required)</li>
              <li><strong>pronunciation:</strong> Romanized pronunciation (optional)</li>
              <li><strong>category:</strong> Category name (required)</li>
              <li><strong>difficulty_level:</strong> beginner, intermediate, or advanced (required)</li>
              <li><strong>examples:</strong> Example sentences separated by semicolons (optional)</li>
            </ul>
          </div>

          <div *ngIf="importType === 'grammar'">
            <p class="text-blue-800 mb-4">Your CSV file should contain the following columns in this exact order:</p>
            <div class="bg-white rounded border p-4 mb-4">
              <code class="text-sm">title,explanation,category,difficulty_level,examples</code>
            </div>
            <ul class="text-sm text-blue-700 space-y-2">
              <li><strong>title:</strong> Grammar rule title (required)</li>
              <li><strong>explanation:</strong> Detailed explanation (required)</li>
              <li><strong>category:</strong> particles, verb_conjugation, or sentence_structure (required)</li>
              <li><strong>difficulty_level:</strong> beginner, intermediate, or advanced (required)</li>
              <li><strong>examples:</strong> Example sentences separated by semicolons (optional)</li>
            </ul>
          </div>

          <div class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <p class="text-sm text-yellow-800">
              <strong>Note:</strong> The first row should contain headers exactly as shown above. 
              Make sure your file is saved as UTF-8 to properly display Korean characters.
            </p>
          </div>
        </div>

        <!-- Sample Data -->
        <div class="bg-white rounded-lg shadow p-6 mb-8">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Sample Data</h3>
          <p class="text-gray-600 mb-4">Here's an example of how your CSV should be formatted:</p>
          
          <div *ngIf="importType === 'vocabulary'" class="bg-gray-50 rounded border p-4 overflow-x-auto">
            <pre class="text-sm text-gray-800">korean,english,pronunciation,category,difficulty_level,examples
안녕하세요,Hello,annyeonghaseyo,Greetings,beginner,"안녕하세요, 만나서 반갑습니다.;안녕하세요, 어떻게 지내세요?"
김치,Kimchi,gimchi,Food & Drink,beginner,"김치가 맛있어요.;김치를 먹고 싶어요."
고마워요,Thank you,gomawoyo,Greetings,beginner,"도와주셔서 고마워요.;정말 고마워요."</pre>
          </div>

          <div *ngIf="importType === 'grammar'" class="bg-gray-50 rounded border p-4 overflow-x-auto">
            <pre class="text-sm text-gray-800">title,explanation,category,difficulty_level,examples
Subject Marking Particle 은/는,"The particles 은/는 are used to mark the topic or subject of a sentence. Use 은 after consonants and 는 after vowels.",particles,beginner,"저는 학생입니다. (I am a student.);책은 재미있어요. (The book is interesting.)"
Present Tense Verb Conjugation,"Korean verbs are conjugated by removing 다 from the infinitive form and adding appropriate endings.",verb_conjugation,beginner,"먹다 → 먹습니다 (to eat);가다 → 갑니다 (to go)"</pre>
          </div>

          <button 
            (click)="downloadSample()"
            class="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
            Download Sample CSV
          </button>
        </div>

        <!-- File Upload -->
        <div class="bg-white rounded-lg shadow p-6 mb-8">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Upload CSV File</h3>
          
          <div class="mb-6">
            <label class="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
              <div class="flex flex-col items-center justify-center pt-5 pb-6">
                <div class="text-6xl text-gray-400 mb-4">📁</div>
                <p class="mb-2 text-sm text-gray-500">
                  <span class="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p class="text-xs text-gray-500">CSV files only</p>
              </div>
              <input 
                type="file" 
                accept=".csv"
                (change)="onFileSelected($event)"
                class="hidden" />
            </label>
          </div>

          <div *ngIf="selectedFile" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div class="flex items-center space-x-3">
              <span class="text-green-600">✓</span>
              <div>
                <p class="text-sm font-medium text-green-900">{{selectedFile.name}}</p>
                <p class="text-xs text-green-700">{{formatFileSize(selectedFile.size)}}</p>
              </div>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <button 
              (click)="processFile()"
              [disabled]="!selectedFile || isProcessing"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
              {{isProcessing ? 'Processing...' : 'Import Data'}}
            </button>
            
            <label class="flex items-center space-x-2">
              <input 
                type="checkbox" 
                [(ngModel)]="skipDuplicates"
                class="rounded border-gray-300 text-blue-600 focus:ring-blue-500">
              <span class="text-sm text-gray-700">Skip duplicate entries</span>
            </label>
          </div>
        </div>

        <!-- Import Results -->
        <div *ngIf="importResults" class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Import Results</h3>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div class="text-2xl font-bold text-green-900">{{importResults.imported}}</div>
              <div class="text-sm text-green-700">Successfully Imported</div>
            </div>
            
            <div class="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div class="text-2xl font-bold text-yellow-900">{{importResults.duplicates}}</div>
              <div class="text-sm text-yellow-700">Duplicates Skipped</div>
            </div>
            
            <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div class="text-2xl font-bold text-red-900">{{importResults.errors.length}}</div>
              <div class="text-sm text-red-700">Errors</div>
            </div>
          </div>

          <div *ngIf="importResults.errors.length > 0" class="mb-4">
            <h4 class="text-md font-semibold text-gray-900 mb-2">Errors:</h4>
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 max-h-64 overflow-y-auto">
              <ul class="text-sm text-red-700 space-y-1">
                <li *ngFor="let error of importResults.errors">• {{error}}</li>
              </ul>
            </div>
          </div>

          <div class="flex justify-between items-center">
            <div class="text-sm text-gray-600">
              Import completed {{importResults.success ? 'successfully' : 'with errors'}}
            </div>
            <button 
              (click)="resetImport()"
              class="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
              Import Another File
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CsvImportComponent implements OnInit {
  importType: 'vocabulary' | 'grammar' = 'vocabulary';
  selectedFile: File | null = null;
  isProcessing = false;
  skipDuplicates = true;
  importResults: ImportResult | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.importType = params['type'] || 'vocabulary';
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      this.selectedFile = file;
      this.importResults = null;
    } else {
      alert('Please select a valid CSV file.');
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  async processFile() {
    if (!this.selectedFile) return;

    this.isProcessing = true;
    
    try {
      const csvText = await this.readFileAsText(this.selectedFile);
      const result = this.parseAndValidateCSV(csvText);
      this.importResults = result;
    } catch (error) {
      this.importResults = {
        success: false,
        imported: 0,
        errors: ['Failed to process file: ' + (error as Error).message],
        duplicates: 0
      };
    } finally {
      this.isProcessing = false;
    }
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target?.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file, 'UTF-8');
    });
  }

  private parseAndValidateCSV(csvText: string): ImportResult {
    const lines = csvText.split('\n').map(line => line.trim()).filter(line => line);
    
    if (lines.length < 2) {
      return {
        success: false,
        imported: 0,
        errors: ['CSV file must contain at least a header row and one data row'],
        duplicates: 0
      };
    }

    const headers = this.parseCSVLine(lines[0]);
    const expectedHeaders = this.getExpectedHeaders();
    
    if (!this.validateHeaders(headers, expectedHeaders)) {
      return {
        success: false,
        imported: 0,
        errors: [`Invalid headers. Expected: ${expectedHeaders.join(', ')}`],
        duplicates: 0
      };
    }

    const errors: string[] = [];
    let imported = 0;
    let duplicates = 0;

    for (let i = 1; i < lines.length; i++) {
      try {
        const data = this.parseCSVLine(lines[i]);
        
        if (data.length !== expectedHeaders.length) {
          errors.push(`Row ${i + 1}: Incorrect number of columns`);
          continue;
        }

        const validationResult = this.validateRow(data, i + 1);
        if (!validationResult.valid) {
          errors.push(...validationResult.errors);
          continue;
        }

        // Here you would actually save to the database
        // For now, we'll just simulate the import
        if (this.skipDuplicates && this.isDuplicate(data)) {
          duplicates++;
        } else {
          imported++;
        }

      } catch (error) {
        errors.push(`Row ${i + 1}: Failed to parse - ${(error as Error).message}`);
      }
    }

    return {
      success: errors.length === 0,
      imported,
      errors,
      duplicates
    };
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  private getExpectedHeaders(): string[] {
    if (this.importType === 'vocabulary') {
      return ['korean', 'english', 'pronunciation', 'category', 'difficulty_level', 'examples'];
    } else {
      return ['title', 'explanation', 'category', 'difficulty_level', 'examples'];
    }
  }

  private validateHeaders(headers: string[], expected: string[]): boolean {
    return headers.length === expected.length && 
           headers.every((header, index) => header.toLowerCase() === expected[index]);
  }

  private validateRow(data: string[], rowNumber: number): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.importType === 'vocabulary') {
      if (!data[0]) errors.push(`Row ${rowNumber}: Korean word is required`);
      if (!data[1]) errors.push(`Row ${rowNumber}: English translation is required`);
      if (!data[3]) errors.push(`Row ${rowNumber}: Category is required`);
      if (!['beginner', 'intermediate', 'advanced'].includes(data[4])) {
        errors.push(`Row ${rowNumber}: Invalid difficulty level`);
      }
    } else {
      if (!data[0]) errors.push(`Row ${rowNumber}: Title is required`);
      if (!data[1]) errors.push(`Row ${rowNumber}: Explanation is required`);
      if (!['particles', 'verb_conjugation', 'sentence_structure'].includes(data[2])) {
        errors.push(`Row ${rowNumber}: Invalid category`);
      }
      if (!['beginner', 'intermediate', 'advanced'].includes(data[3])) {
        errors.push(`Row ${rowNumber}: Invalid difficulty level`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  private isDuplicate(data: string[]): boolean {
    // Simulate duplicate checking
    // In a real implementation, you'd check against existing data in the database
    return Math.random() < 0.1; // 10% chance of duplicate for demo
  }

  downloadSample() {
    let csvContent = '';
    
    if (this.importType === 'vocabulary') {
      csvContent = `korean,english,pronunciation,category,difficulty_level,examples
안녕하세요,Hello,annyeonghaseyo,Greetings,beginner,"안녕하세요, 만나서 반갑습니다.;안녕하세요, 어떻게 지내세요?"
김치,Kimchi,gimchi,Food & Drink,beginner,"김치가 맛있어요.;김치를 먹고 싶어요."
고마워요,Thank you,gomawoyo,Greetings,beginner,"도와주셔서 고마워요.;정말 고마워요."`;
    } else {
      csvContent = `title,explanation,category,difficulty_level,examples
Subject Marking Particle 은/는,"The particles 은/는 are used to mark the topic or subject of a sentence. Use 은 after consonants and 는 after vowels.",particles,beginner,"저는 학생입니다. (I am a student.);책은 재미있어요. (The book is interesting.)"
Present Tense Verb Conjugation,"Korean verbs are conjugated by removing 다 from the infinitive form and adding appropriate endings.",verb_conjugation,beginner,"먹다 → 먹습니다 (to eat);가다 → 갑니다 (to go)"`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sample_${this.importType}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  resetImport() {
    this.selectedFile = null;
    this.importResults = null;
    this.isProcessing = false;
  }

  goBack() {
    this.router.navigate(['/admin']);
  }
}