"use client"
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft, Home} from "lucide-react"

type Category = "All" | "Power Tools" | "Hand Tools" | "Safety Gear";
interface EquipmentItem {
    id: number;
    name: string;
    category: Category;
    emoji: string;
}

const CATEGORIES: Category[] = ["All", "Power Tools", "Hand Tools", "Safety Gear"];

const EQUIPMENT_ITEMS: EquipmentItem[] = [
        { id: 1, name: "Drill A",     category: "Power Tools", emoji: "🔧" },
        { id: 2, name: "Screwdriver", category: "Hand Tools",  emoji: "🪛" },
        { id: 3, name: "Drill B",     category: "Power Tools", emoji: "🔧" },
        { id: 4, name: "Wrench",      category: "Hand Tools",  emoji: "🔩" },
        { id: 5, name: "Drill C",     category: "Power Tools", emoji: "🔧" },
        { id: 6, name: "Hammer",      category: "Hand Tools",  emoji: "🔨" },
      ];

