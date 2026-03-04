"use client"
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft, Home} from "lucide-react";
import { ComponentType } from "react";
import { GiDrill, GiHammerNails } from "react-icons/gi";
import { FaWrench } from "react-icons/fa";

type Category = "All" | "Power Tools" | "Hand Tools" | "Safety Gear";
interface EquipmentItem {
    id: number;
    name: string;
    category: Category;
    icon: ComponentType<{ size?: number; className?: string }>;
}

const CATEGORIES: Category[] = ["All", "Power Tools", "Hand Tools", "Safety Gear"];

const EQUIPMENT_ITEMS: EquipmentItem[] = [
        { id: 1, name: "Drill A",     category: "Power Tools", icon: GiDrill},
        { id: 2, name: "Screwdriver", category: "Hand Tools",  icon: GiScrewdriver},
        { id: 3, name: "Drill B",     category: "Power Tools", icon: GiDrill},
        { id: 4, name: "Wrench",      category: "Hand Tools",  icon: FaWrench},
        { id: 5, name: "Drill C",     category: "Power Tools", icon: GiDrill},
        { id: 6, name: "Hammer",      category: "Hand Tools",  icon: GiHammerNails},
];

