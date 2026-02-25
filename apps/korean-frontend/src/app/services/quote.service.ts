import { Injectable } from '@angular/core';

export interface MotivationalQuote {
  text: string;
  author: string;
}

@Injectable({
  providedIn: 'root'
})
export class QuoteService {
  private quotes: MotivationalQuote[] = [
    {
      text: "A different language is a different vision of life.",
      author: "Federico Fellini"
    },
    {
      text: "To have another language is to possess a second soul.",
      author: "Charlemagne"
    },
    {
      text: "Language is the road map of a culture. It tells you where its people come from and where they are going.",
      author: "Rita Mae Brown"
    },
    {
      text: "The limits of my language mean the limits of my world.",
      author: "Ludwig Wittgenstein"
    },
    {
      text: "Learning another language is not only learning different words for the same things, but learning another way to think about things.",
      author: "Flora Lewis"
    },
    {
      text: "One language sets you in a corridor for life. Two languages open every door along the way.",
      author: "Frank Smith"
    },
    {
      text: "If you talk to a man in a language he understands, that goes to his head. If you talk to him in his own language, that goes to his heart.",
      author: "Nelson Mandela"
    },
    {
      text: "Language learning is not a spectator sport.",
      author: "D. Freeman & J. Freeman"
    },
    {
      text: "Those who know nothing of foreign languages know nothing of their own.",
      author: "Johann Wolfgang von Goethe"
    },
    {
      text: "Language is not a genetic gift, it is a social gift. Learning a new language is becoming a member of the club.",
      author: "Frank Smith"
    },
    {
      text: "Every language is a world. Without translation, we would inhabit parishes bordering on silence.",
      author: "George Steiner"
    },
    {
      text: "Learn everything you can, anytime you can, from anyone you can; there will always come a time when you will be grateful you did.",
      author: "Sarah Caldwell"
    },
    {
      text: "The beautiful thing about learning is that no one can take it away from you.",
      author: "B.B. King"
    },
    {
      text: "You can never understand one language until you understand at least two.",
      author: "Geoffrey Willans"
    },
    {
      text: "Language is the key to the heart of people.",
      author: "Ahmed Deedat"
    },
    {
      text: "A new language is a new life.",
      author: "Persian Proverb"
    },
    {
      text: "The man who does not know other languages, unless he is a man of genius, necessarily has deficiencies in his ideas.",
      author: "Victor Hugo"
    },
    {
      text: "Language is power, life and the instrument of culture, the instrument of domination and liberation.",
      author: "Angela Carter"
    },
    {
      text: "Change your language and you change your thoughts.",
      author: "Karl Albrecht"
    },
    {
      text: "Study as if you were going to live forever; live as if you were going to die tomorrow.",
      author: "Maria Mitchell"
    },
    {
      text: "The only impossible journey is the one you never begin.",
      author: "Tony Robbins"
    },
    {
      text: "Learning never exhausts the mind.",
      author: "Leonardo da Vinci"
    },
    {
      text: "Success is the sum of small efforts, repeated day in and day out.",
      author: "Robert Collier"
    },
    {
      text: "The expert in anything was once a beginner.",
      author: "Helen Hayes"
    },
    {
      text: "Progress, not perfection.",
      author: "Unknown"
    },
    {
      text: "Don't watch the clock; do what it does. Keep going.",
      author: "Sam Levenson"
    },
    {
      text: "It always seems impossible until it's done.",
      author: "Nelson Mandela"
    },
    {
      text: "The way to get started is to quit talking and begin doing.",
      author: "Walt Disney"
    },
    {
      text: "Believe you can and you're halfway there.",
      author: "Theodore Roosevelt"
    },
    {
      text: "Practice makes progress, not perfect.",
      author: "Unknown"
    }
  ];

  getDailyQuote(): MotivationalQuote {
    // Use current date to generate a consistent daily quote
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const quoteIndex = dayOfYear % this.quotes.length;
    
    return this.quotes[quoteIndex];
  }

  getRandomQuote(): MotivationalQuote {
    const randomIndex = Math.floor(Math.random() * this.quotes.length);
    return this.quotes[randomIndex];
  }
}